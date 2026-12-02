const nodemailer = require('nodemailer');
const net = require('net');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const logger = require('./logger');

const SMTP_HOST = process.env.SMTP_HOST || '127.0.0.1';
const SMTP_PORT = Number(process.env.SMTP_PORT || 1025);
const SMTP_FROM =
  process.env.SMTP_FROM || 'HJM Dental Lab <no-reply@hjmdental.local>';

let transporter = null;
let mailpitProc = null;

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

/**
 * Send an email via configured SMTP (defaults to local Mailpit on port 1025).
 * Never throws in non-critical notification flows; logs warning if unreachable.
 */
async function sendEmail({ to, subject, text, html }) {
  if (process.env.NODE_ENV === 'test') {
    return { skipped: true };
  }

  try {
    const info = await getTransporter().sendMail({
      from: SMTP_FROM,
      to,
      subject,
      text,
      html,
    });
    logger.info('Email dispatched', {
      to,
      subject,
      messageId: info.messageId,
    });
    return info;
  } catch (error) {
    logger.warn('Email delivery failed (is Mailpit running on port 1025?)', {
      to,
      subject,
      error: error.message,
    });
    return { error: error.message };
  }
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
  startDevMailpit,
  stopDevMailpit,
};
