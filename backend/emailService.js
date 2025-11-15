const nodemailer = require('nodemailer');
require('dotenv').config();

// Default frontend URL and fallback FROM
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
let FROM_EMAIL = process.env.FROM_EMAIL || 'no-reply@localhost';

// Mail config kept in memory (not persisted). Use the admin API to set this at runtime.
// Structure: { mode: 'smtp'|'gmail'|null, smtp: {host,port,user,pass,secure}, gmail: {user,pass}, from }
let mailConfig = {
  mode: null,
  smtp: null,
  gmail: null,
  from: FROM_EMAIL,
};

let transporter = null;

function createTransporterFromConfig() {
  transporter = null;

  // Use SMTP config if present
  if (mailConfig.mode === 'smtp' && mailConfig.smtp && mailConfig.smtp.user && mailConfig.smtp.pass) {
    const s = mailConfig.smtp;
    transporter = nodemailer.createTransport({
      host: s.host,
      port: s.port || 587,
      secure: !!s.secure,
      auth: {
        user: s.user,
        pass: s.pass,
      },
      tls: {
        rejectUnauthorized: process.env.NODE_ENV === 'production',
      },
    });
    return transporter;
  }

  // Gmail convenience (App Password)
  if (mailConfig.mode === 'gmail' && mailConfig.gmail && mailConfig.gmail.user && mailConfig.gmail.pass) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: mailConfig.gmail.user,
        pass: mailConfig.gmail.pass,
      },
    });
    return transporter;
  }

  // Fall back to environment variables if present (legacy behavior)
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    const SMTP_PORT = parseInt(process.env.SMTP_PORT || '587', 10);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      tls: { rejectUnauthorized: process.env.NODE_ENV === 'production' },
    });
    return transporter;
  }

  if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_PASS },
    });
    return transporter;
  }

  return null;
}

// Initialize transporter at module load if env vars are present and verify connection.
function initTransporterOnStartup() {
  try {
    transporter = createTransporterFromConfig();
    if (transporter) {
      // Verify SMTP connection (will attempt a NOOP or EHLO depending on transporter)
      transporter.verify((err, success) => {
        if (err) {
          console.error('Mail transporter verification failed:', err && err.message ? err.message : err);
          // Keep transporter; send attempts will fail and fall back to console if necessary
        } else {
          console.log('Mail transporter verified and ready to send messages');
        }
      });
    } else {
      console.log('No mail transporter configured; using console fallback for emails');
    }
  } catch (err) {
    console.error('Failed to initialize mail transporter on startup', err && err.message ? err.message : err);
  }
}

// Run initialization now
initTransporterOnStartup();

function defaultTemplates() {
  const subject = 'Reset your HJM account password';
  const html = `
    <html>
      <body style="font-family: Arial, sans-serif; color:#222;">
        <div style="max-width:600px;margin:0 auto;padding:20px;">
          <h2 style="color:#0b5cff">HJM Dental Laboratory</h2>
          <p>Hi {{name}},</p>
          <p>We received a request to reset the password for your account. Click the button below to reset it. This link will expire in one hour.</p>
          <p style="text-align:center;margin:30px 0;"><a href="{{resetLink}}" style="background:#0b5cff;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;">Reset Password</a></p>
          <p>If the button above does not work, copy and paste the following link into your browser:</p>
          <p style="word-break:break-all"><a href="{{resetLink}}">{{resetLink}}</a></p>
          <hr />
          <p style="font-size:12px;color:#666">If you did not request a password reset, you can safely ignore this email.</p>
          <p style="font-size:12px;color:#666">&copy; ${new Date().getFullYear()} HJM Dental Laboratory</p>
        </div>
      </body>
    </html>
  `;

  const text = `Hi {{name}},\n\n` +
    `We received a request to reset the password for your account. Open this link to reset it (expires in 1 hour): {{resetLink}}\n\n` +
    `If you did not request a password reset, ignore this email.\n\n` +
    `- HJM Dental Laboratory`;

  return { subject, html, text };
}

function renderTemplate(template, vars = {}) {
  if (!template) return '';
  return Object.keys(vars).reduce((t, k) => {
    const re = new RegExp(`{{\\s*${k}\\s*}}`, 'g');
    return t.replace(re, vars[k] || '');
  }, template);
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>"'\/]/g, function (s) {
    switch (s) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      case "'": return '&#39;';
      case '/': return '&#x2F;';
      default: return s;
    }
  });
}

async function sendPasswordResetEmail({ to, name, token, resetLink, subject, htmlTemplate, textTemplate, templateVars = {} }) {
  try {
    if (!transporter) transporter = createTransporterFromConfig();

    // If caller provided a raw token but not a resetLink, build default link (encode token and email)
    const link = resetLink || (token ? `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(to)}` : '');

    // Resolve templates: prefer provided templates, else defaults
    const defaults = defaultTemplates();
    const finalSubject = subject || defaults.subject;
    const finalHtmlTemplate = htmlTemplate || defaults.html;
    const finalTextTemplate = textTemplate || defaults.text;

    // Merge template variables: include name and resetLink
    const vars = { name: name || '', resetLink: link, ...templateVars };
    // Escape values for HTML template to avoid injection
    const htmlVars = Object.keys(vars).reduce((acc, k) => ({ ...acc, [k]: escapeHtml(vars[k]) }), {});
    const finalHtml = renderTemplate(finalHtmlTemplate, htmlVars);
    // For plain text, use raw values (no HTML escaping)
    const finalText = renderTemplate(finalTextTemplate, vars);

    if (!transporter) {
      // Dev fallback: log the reset link and return success so flow can continue without SMTP
      console.log(`(emailService fallback) Password reset link for ${to}: ${link}`);
      return { ok: true, provider: 'console', resetLink: link };
    }

    const info = await transporter.sendMail({
      from: mailConfig.from || FROM_EMAIL,
      to,
      subject: finalSubject,
      text: finalText,
      html: finalHtml,
    });

    // Log minimal info for monitoring (do not log token)
    console.log('Password reset email sent', { to, messageId: info && info.messageId });
    return { ok: true, provider: 'smtp', info };
  } catch (err) {
    console.error('Failed to send password reset email', err && err.message ? err.message : err);
    return { ok: false, error: err && err.message ? err.message : String(err) };
  }
}

// Runtime API to set mail configuration (keeps credentials in memory)
function setMailConfig(cfg = {}) {
  // Accept multiple shapes for cfg:
  // - { mode: 'smtp'|'gmail'|'clear', smtp: {...}, gmail: {...}, from }
  // - { host, port, secure, user, pass, from }  (simple SMTP payload)
  if (!cfg || cfg.mode === 'clear') {
    mailConfig = { mode: null, smtp: null, gmail: null, from: process.env.FROM_EMAIL || 'no-reply@localhost' };
    FROM_EMAIL = mailConfig.from;
    transporter = null;
    return mailConfig;
  }

  // Simple SMTP payload provided (host/user/pass)
  if (cfg.host && cfg.user && cfg.pass) {
    mailConfig.mode = 'smtp';
    mailConfig.smtp = {
      host: cfg.host,
      port: parseInt(cfg.port || 587, 10),
      user: cfg.user,
      pass: cfg.pass,
      secure: !!cfg.secure,
    };
  } else if (cfg.mode === 'smtp' && cfg.smtp) {
    mailConfig.mode = 'smtp';
    mailConfig.smtp = { host: cfg.smtp.host, port: cfg.smtp.port || 587, user: cfg.smtp.user, pass: cfg.smtp.pass, secure: !!cfg.smtp.secure };
  } else if (cfg.mode === 'gmail' && cfg.gmail) {
    mailConfig.mode = 'gmail';
    mailConfig.gmail = { user: cfg.gmail.user, pass: cfg.gmail.pass };
  } else if (cfg.mode === 'gmail' && cfg.user && cfg.pass) {
    // support { mode: 'gmail', user, pass }
    mailConfig.mode = 'gmail';
    mailConfig.gmail = { user: cfg.user, pass: cfg.pass };
  }

  if (cfg.from) {
    mailConfig.from = cfg.from;
    FROM_EMAIL = cfg.from;
  }

  // Recreate transporter
  transporter = createTransporterFromConfig();

  // Verify transporter asynchronously and log result (non-blocking)
  if (transporter) {
    transporter.verify((err, success) => {
      if (err) {
        console.error('Mail transporter verification failed after runtime config:', err && err.message ? err.message : err);
      } else {
        console.log('Mail transporter verified and ready to send messages (runtime config)');
      }
    });
  }

  return mailConfig;
}

function getMailConfig() {
  return { ...mailConfig };
}

module.exports = { sendPasswordResetEmail, setMailConfig, getMailConfig };

// Convenience wrapper for the simple signature requested by the spec
async function sendPasswordResetEmailSimple(userEmail, resetLink) {
  return sendPasswordResetEmail({ to: userEmail, name: '', resetLink });
}

module.exports.sendPasswordResetEmailSimple = sendPasswordResetEmailSimple;
