const nodemailer = require('nodemailer');
const net = require('net');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const logger = require('./logger');
const { getPool } = require('../database/connection');

const SMTP_HOST = process.env.SMTP_HOST || '127.0.0.1';
const SMTP_PORT = Number(process.env.SMTP_PORT || 1025);
const SMTP_FROM =
  process.env.SMTP_FROM || 'HJM Dental Lab <no-reply@hjmdental.local>';

let transporter = null;
let mailpitProc = null;
let outboxTimer = null;
let outboxBusy = false;

function isPortOpen(host, port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    socket.setTimeout(300);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      resolve(false);
    });
  });
}

function resolveMailpitBinary() {
  if (process.platform !== 'win32') return 'mailpit';
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return 'mailpit';

  const wingetLink = path.join(localAppData, 'Microsoft', 'WinGet', 'Links', 'mailpit.exe');
  if (fs.existsSync(wingetLink)) return wingetLink;

  const pkgRoot = path.join(localAppData, 'Microsoft', 'WinGet', 'Packages');
  try {
    const dir = fs.readdirSync(pkgRoot).find((d) => d.startsWith('axllent.mailpit'));
    if (dir) {
      const exe = path.join(pkgRoot, dir, 'mailpit.exe');
      if (fs.existsSync(exe)) return exe;
    }
  } catch {
    // Fallback to PATH
  }
  return 'mailpit';
}

async function startDevMailpit() {
  if (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'test') {
    return;
  }
  if (await isPortOpen(SMTP_HOST, SMTP_PORT)) {
    logger.info('Mailpit SMTP/UI ready at http://localhost:8025');
    return;
  }
  const binary = resolveMailpitBinary();
  const proc = spawn(binary, ['--quiet'], {
    stdio: 'ignore',
    windowsHide: true,
  });
  proc.once('error', (err) => {
    if (err.code === 'ENOENT') {
      logger.info('Mailpit not installed (optional): run "winget install axllent.mailpit"');
    } else {
      logger.warn('Could not auto-start Mailpit', { error: err.message });
    }
    mailpitProc = null;
  });
  proc.once('spawn', () => {
    mailpitProc = proc;
    logger.info('Mailpit auto-started -> UI: http://localhost:8025 | SMTP: 1025');
  });
}

function stopDevMailpit() {
  if (mailpitProc && !mailpitProc.killed) {
    mailpitProc.kill();
    mailpitProc = null;
  }
}

function getTransporter() {
  if (transporter) return transporter;

  const config = {
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true',
  };

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    config.auth = {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    };
  }

  transporter = nodemailer.createTransport(config);
  return transporter;
}

const smtpBreaker = {
  failures: 0,
  openedAt: 0,
  threshold: 5,
  cooldownMs: 60000,
  isOpen() {
    if (this.failures < this.threshold) return false;
    if (Date.now() - this.openedAt >= this.cooldownMs) return false;
    return true;
  },
  recordSuccess() {
    if (this.failures > 0) {
      logger.info('SMTP circuit breaker closed');
    }
    this.failures = 0;
    this.openedAt = 0;
  },
  recordFailure(errMsg) {
    this.failures += 1;
    if (this.failures >= this.threshold && !this.openedAt) {
      this.openedAt = Date.now();
      logger.warn('SMTP circuit breaker opened (60s cooldown)', { error: errMsg });
    }
  },
};

async function sendEmailNow({ to, subject, text, html }) {
  if (smtpBreaker.isOpen()) {
    throw new Error('SMTP circuit breaker open');
  }
  try {
    const info = await getTransporter().sendMail({
      from: SMTP_FROM,
      to,
      subject,
      text,
      html,
    });
    smtpBreaker.recordSuccess();
    logger.info('Email dispatched', {
      to,
      subject,
      messageId: info.messageId,
    });
    return info;
  } catch (err) {
    smtpBreaker.recordFailure(err.message);
    throw err;
  }
}

async function processEmailOutbox() {
  if (outboxBusy || process.env.NODE_ENV === 'test' || smtpBreaker.isOpen()) return;
  outboxBusy = true;
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT outboxID, recipient, subject, textBody, htmlBody, attempts
       FROM email_outbox
       WHERE status = 'pending' AND nextAttemptAt <= NOW()
       ORDER BY outboxID ASC
       LIMIT 5`
    );
    for (const row of rows) {
      try {
        await sendEmailNow({
          to: row.recipient,
          subject: row.subject,
          text: row.textBody,
          html: row.htmlBody,
        });
        await pool.query(
          "UPDATE email_outbox SET status = 'sent', sentAt = NOW() WHERE outboxID = ?",
          [row.outboxID]
        );
      } catch (err) {
        const nextAttempts = Number(row.attempts || 0) + 1;
        const nextStatus = nextAttempts >= 3 ? 'failed' : 'pending';
        await pool.query(
          `UPDATE email_outbox
           SET attempts = ?, status = ?, lastError = ?,
               nextAttemptAt = DATE_ADD(NOW(), INTERVAL 30 SECOND)
           WHERE outboxID = ?`,
          [nextAttempts, nextStatus, String(err.message || err), row.outboxID]
        );
        logger.warn('Email outbox attempt failed', {
          outboxID: row.outboxID,
          attempts: nextAttempts,
          error: err.message,
        });
      }
    }
  } catch {
    // Outbox table may not exist yet prior to migration
  } finally {
    outboxBusy = false;
  }
}

function startOutboxWorker() {
  if (outboxTimer || process.env.NODE_ENV === 'test') return;
  outboxTimer = setInterval(() => {
    processEmailOutbox().catch(() => {});
  }, 15000);
  outboxTimer.unref();
}

function stopOutboxWorker() {
  if (outboxTimer) {
    clearInterval(outboxTimer);
    outboxTimer = null;
  }
}

/**
 * Queue an email via email_outbox (durable retry), falling back to direct send.
 */
async function sendEmail({ to, subject, text, html }) {
  if (process.env.NODE_ENV === 'test') {
    return { skipped: true };
  }

  try {
    const pool = getPool();
    const [res] = await pool.query(
      `INSERT INTO email_outbox (recipient, subject, textBody, htmlBody)
       VALUES (?, ?, ?, ?)`,
      [to, subject, text || null, html || null]
    );
    setImmediate(() => {
      processEmailOutbox().catch(() => {});
    });
    return { queued: true, outboxID: res.insertId };
  } catch {
    try {
      return await sendEmailNow({ to, subject, text, html });
    } catch (error) {
      logger.warn('Email delivery failed (is Mailpit running on port 1025?)', {
        to,
        subject,
        error: error.message,
      });
      return { error: error.message };
    }
  }
}

async function resolveClientEmail(pool, clientID) {
  if (!pool || !clientID) return null;
  try {
    const [users] = await pool.query(
      'SELECT email FROM user WHERE clientID = ? AND email IS NOT NULL LIMIT 1',
      [Number(clientID)]
    );
    if (users.length > 0 && users[0].email) return users[0].email;

    const [clients] = await pool.query(
      'SELECT contactInfo FROM client WHERE clientID = ? LIMIT 1',
      [Number(clientID)]
    );
    const contact = clients[0]?.contactInfo || '';
    return contact.includes('@') ? contact.trim() : null;
  } catch (err) {
    logger.warn('resolveClientEmail failed', { clientID, error: err.message });
    return null;
  }
}

async function resolveAdminEmails(pool) {
  if (!pool) return [];
  try {
    const [rows] = await pool.query(
      "SELECT email FROM user WHERE role IN ('admin', 'staff') AND status = 'active' AND email IS NOT NULL"
    );
    return rows.map((r) => r.email).filter(Boolean);
  } catch (err) {
    logger.warn('resolveAdminEmails failed', { error: err.message });
    return [];
  }
}

const APP_URL = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');

const parseRestoration = (desc) => {
  if (!desc) return 'Custom Dental Restoration';
  const first = String(desc).split('|')[0]?.trim() || '';
  return first.replace(/^Type:\s*/i, '').trim() || 'Custom Dental Restoration';
};

const escapeHtml = (val) =>
  String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

function renderLabEmail({
  heading,
  badge,
  badgeBg = '#e0f2fe',
  badgeColor = '#0369a1',
  intro,
  rows = [],
  ctaLabel,
  ctaUrl,
  footerNote,
}) {
  const rowsHtml = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#64748b;font-size:12px;font-weight:600;width:38%;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;font-weight:600;">
            ${escapeHtml(value)}
          </td>
        </tr>`
    )
    .join('');

  const ctaHtml =
    ctaLabel && ctaUrl
      ? `<div style="margin:20px 0 4px;">
          <a href="${escapeHtml(ctaUrl)}"
             style="display:inline-block;background:#0072B2;color:#ffffff;padding:11px 18px;border-radius:8px;text-decoration:none;font-size:13px;font-weight:700;">
            ${escapeHtml(ctaLabel)}
          </a>
        </div>`
      : '';

  return `
    <div style="background:#f8fafc;padding:24px;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
        <div style="background:#0f172a;color:#ffffff;padding:18px 24px;">
          <div style="font-size:16px;font-weight:700;">HJM Dental Laboratory</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">Automated Laboratory Notification</div>
        </div>
        <div style="padding:24px;">
          <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:${badgeBg};color:${badgeColor};font-size:11px;font-weight:700;text-transform:uppercase;">
            ${escapeHtml(badge)}
          </span>
          <h2 style="margin:12px 0 8px;font-size:18px;color:#0f172a;">${escapeHtml(heading)}</h2>
          <p style="margin:0 0 18px;font-size:14px;color:#475569;line-height:1.5;">${escapeHtml(intro)}</p>
          <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;">
            ${rowsHtml}
          </table>
          ${ctaHtml}
          ${footerNote ? `<p style="margin:16px 0 0;font-size:12px;color:#64748b;">${escapeHtml(footerNote)}</p>` : ''}
        </div>
        <div style="padding:12px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8;">
          HJM Dental Laboratory Management Information System
        </div>
      </div>
    </div>`;
}

async function sendNewCaseAdminEmail({
  to,
  jobOrderID,
  patientName,
  clinicName,
  description,
  dueDate,
}) {
  if (!to) return { skipped: true };
  const dueText = dueDate
    ? new Date(dueDate).toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Standard Turnaround';
  const heading = `New Case #${jobOrderID} Submitted`;

  return sendEmail({
    to,
    subject: `[Admin Alert] HJM Dental Lab — ${heading}`,
    text: `${heading} by ${clinicName || 'Partner Clinic'} for ${patientName || 'Patient'}. Target Due: ${dueText}.`,
    html: renderLabEmail({
      heading,
      badge: 'New Digital Rx',
      badgeBg: '#e0f2fe',
      badgeColor: '#0369a1',
      intro: `${clinicName || 'A partner clinic'} submitted a new laboratory prescription awaiting review.`,
      rows: [
        ['Case ID', `#${jobOrderID}`],
        ['Clinic / Dentist', clinicName || 'Partner Clinic'],
        ['Patient', patientName || 'Anonymous Patient'],
        ['Restoration', parseRestoration(description)],
        ['Target Due Date', dueText],
      ],
      ctaLabel: `Review Case #${jobOrderID}`,
      ctaUrl: `${APP_URL}/admin/in?caseId=${jobOrderID}`,
      footerNote: 'Open In-Cases in the Admin Dashboard to review and approve this prescription.',
    }),
  });
}

async function sendCaseStatusEmail({
  to,
  jobOrderID,
  patientName,
  description,
  status,
  dueDate,
  remarks,
}) {
  if (!to) return { skipped: true };
  const normalized = String(status || '').toLowerCase();
  const statusMap = {
    new: {
      badge: 'Order Received',
      bg: '#e0f2fe',
      color: '#0369a1',
      heading: `Case #${jobOrderID} Received`,
      intro: `We have received your prescription for ${patientName || 'your patient'} and queued it for lab review.`,
    },
    'in-progress': {
      badge: 'In Production',
      bg: '#e0f2fe',
      color: '#0369a1',
      heading: `Case #${jobOrderID} Approved & In Production`,
      intro: `Your prescription for ${patientName || 'your patient'} has been verified and started on the lab bench.`,
    },
    accepted: {
      badge: 'Out for Delivery',
      bg: '#e0f2fe',
      color: '#0369a1',
      heading: `Case #${jobOrderID} is Out for Delivery`,
      intro: `Your laboratory case for ${patientName || 'your patient'} has finished processing and is ready for release.`,
    },
    completed: {
      badge: 'Completed & Ready',
      bg: '#dcfce7',
      color: '#15803d',
      heading: `Case #${jobOrderID} is Completed & Ready`,
      intro: `Your laboratory case for ${patientName || 'your patient'} has finished processing and is ready for release.`,
    },
    declined: {
      badge: 'Declined',
      bg: '#fee2e2',
      color: '#b91c1c',
      heading: `Case #${jobOrderID} Was Declined`,
      intro: `Your prescription for ${patientName || 'your patient'} could not be processed. Please review the lab notes below.`,
    },
  };
  const meta = statusMap[normalized] || statusMap['in-progress'];
  const dueText = dueDate
    ? new Date(dueDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Standard Turnaround';

  return sendEmail({
    to,
    subject: `[Client Update] HJM Dental Lab — ${meta.heading}`,
    text: `${meta.heading}. Patient: ${patientName || 'Patient'}. Target Due: ${dueText}.`,
    html: renderLabEmail({
      heading: meta.heading,
      badge: meta.badge,
      badgeBg: meta.bg,
      badgeColor: meta.color,
      intro: meta.intro,
      rows: [
        ['Case ID', `#${jobOrderID}`],
        ['Patient', patientName || 'Anonymous Patient'],
        ['Restoration', parseRestoration(description)],
        ['Current Status', meta.badge],
        ['Target Due Date', dueText],
        ...(remarks ? [['Lab Notes', remarks]] : []),
      ],
      ctaLabel: 'Open Client Portal',
      ctaUrl: `${APP_URL}/portal`,
      footerNote: 'Track full case progress anytime in your Client Portal.',
    }),
  });
}

async function sendPickupDispatchedEmail({
  to,
  pickupID,
  clinicName,
  riderName,
  riderPhone,
  pickupDate,
  timeSlot,
}) {
  if (!to) return { skipped: true };
  const dateText = pickupDate
    ? new Date(pickupDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Scheduled';

  return sendEmail({
    to,
    subject: `HJM Dental Lab — Rider Dispatched for Pick-up PU-${pickupID}`,
    text: `Rider ${riderName || 'Lab Messenger'} (${riderPhone || 'N/A'}) has been dispatched for PU-${pickupID} (${dateText} ${timeSlot}).`,
    html: renderLabEmail({
      heading: `Rider Dispatched (PU-${pickupID})`,
      badge: 'Rider Dispatched',
      badgeColor: '#0072B2',
      intro: `A lab messenger has been assigned to pick up your physical impressions/models for ${clinicName}.`,
      rows: [
        ['Pick-up ID', `PU-${pickupID}`],
        ['Clinic', clinicName],
        ['Assigned Rider', riderName || 'HJM Lab Messenger'],
        ['Rider Contact', riderPhone || 'On file'],
        ['Schedule', `${dateText} • ${timeSlot}`],
      ],
      footerNote: 'Please keep the impression box ready at your clinic reception.',
    }),
  });
}

async function sendPasswordResetEmail({ to, resetLink }) {
  return sendEmail({
    to,
    subject: 'HJM Dental Lab — Reset Your Password',
    text: `Reset your password using this link (valid for 1 hour): ${resetLink}`,
    html: `
      <div style="font-family: sans-serif; max-width: 520px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Click the button below to reset your HJM Dental Lab password:</p>
        <p style="margin: 24px 0;">
          <a href="${resetLink}"
             style="background:#0072B2;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">
            Reset Password
          </a>
        </p>
        <p style="color:#64748b;font-size:13px;">
          This link expires in 1 hour. If you did not request this, ignore this email.
        </p>
      </div>
    `,
  });
}

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendNewCaseAdminEmail,
  sendCaseStatusEmail,
  sendPickupDispatchedEmail,
  resolveClientEmail,
  resolveAdminEmails,
  startDevMailpit,
  stopDevMailpit,
  startOutboxWorker,
  stopOutboxWorker,
  processEmailOutbox,
};
