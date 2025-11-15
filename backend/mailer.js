const nodemailer = require('nodemailer');
const sgMail = require('@sendgrid/mail');

const FROM_EMAIL = process.env.FROM_EMAIL || 'no-reply@hjmclinic.com';

async function sendWithSendGrid(to, subject, html, text) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  const msg = {
    to,
    from: FROM_EMAIL,
    subject,
    text: text || html,
    html
  };
  return sgMail.send(msg);
}

async function sendWithSMTP(to, subject, html, text) {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) throw new Error('SMTP not configured');

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465, false for other ports
    auth: { user, pass }
  });

  return transporter.sendMail({
    from: FROM_EMAIL,
    to,
    subject,
    text: text || html,
    html
  });
}

async function sendPasswordResetEmail({ to, name, resetLink }) {
  const subject = 'Reset your HJM account password';
  const html = `<p>Hi ${name || ''},</p><p>Click the link below to reset your password. This link is valid for one hour.</p><p><a href="${resetLink}">Reset password</a></p><p>If you didn't request this, ignore this email.</p>`;
  const text = `Hi ${name || ''},\n\nOpen this link to reset your password (expires in 1 hour): ${resetLink}\n\nIf you didn't request this, ignore this email.`;

  try {
    if (process.env.SENDGRID_API_KEY) {
      await sendWithSendGrid(to, subject, html, text);
      return { ok: true, provider: 'sendgrid' };
    }

    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      await sendWithSMTP(to, subject, html, text);
      return { ok: true, provider: 'smtp' };
    }

    // Fallback: log to console (development)
    console.log(`(mailer fallback) Password reset email to ${to}: ${resetLink}`);
    return { ok: true, provider: 'console' };
  } catch (err) {
    console.error('Failed to send reset email', err);
    return { ok: false, error: err.message };
  }
}

module.exports = { sendPasswordResetEmail };
