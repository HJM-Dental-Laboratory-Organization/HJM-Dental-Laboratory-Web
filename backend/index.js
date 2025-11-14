const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const emailService = require('./emailService');
const rateLimiter = require('./middleware/rateLimiter');
const { authenticateToken, requireAdmin } = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize database file with sample data if it doesn't exist
const fs = require('fs');
const dbPath = path.join(__dirname, 'data', 'db.json');
if (!fs.existsSync(dbPath)) {
  const initialData = {
    users: [],
    invitations: [],
    clients: [
      { clientID: 1, clinicID: 1, clientName: 'Michael Johnson', contactInfo: '09171234567', created_at: new Date().toISOString() },
      { clientID: 2, clinicID: 1, clientName: 'Sarah Williams', contactInfo: '09181234567', created_at: new Date().toISOString() }
    ],
    clinics: [
      { clinicID: 1, clinicName: 'Downtown Dental Care', clinicAddress: '123 Main St' },
      { clinicID: 2, clinicName: 'Smile Studio', clinicAddress: '456 Oak Ave' }
    ],
    joborders: [
      { jobOrderID: 1, clientID: 1, clinicID: 1, caseID: 1, technicianID: 1, patientName: 'Michael Johnson', timeAdded: '08:30:00', dateAdded: '2025-11-01', jobOrderStatus: 'in-progress', jobOrderDescription: 'Retainer for patient', jobOrderQuantity: 1, dueDate: '2025-11-15', completionDate: null, note: 'Rush order', remarks: 'High priority', jobOrderPrice: 1500 }
    ]
  };
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf8');
}

// Seed admin user if not present
async function seedDatabase() {
  const users = db.getUsers();
  if (!users || users.length === 0) {
    const adminPassword = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'admin123', 10);
    const adminUser = {
      id: 'user_admin',
      name: 'Administrator',
      email: process.env.ADMIN_EMAIL || 'admin@hjmclinic.com',
      password: adminPassword,
      role: 'admin',
      createdAt: new Date().toISOString()
    };
    db.addUser(adminUser);
    console.log('✅ Seeded admin user:', adminUser.email);
  }
}

seedDatabase().catch(err => console.error('Seed error', err));

// Serve client static files (if present)
app.use('/', express.static(path.join(__dirname, '..', 'frontend', 'dist')));

// Simple API: clients, clinics, joborders
app.get('/api/clients', authenticateToken, async (req, res) => {
  try {
    const rows = await db.getClients();
    res.json({ value: rows, Count: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/api/clients', authenticateToken, async (req, res) => {
  const { clinicID, clientName, contactInfo } = req.body;
  if (!clientName) return res.status(400).json({ error: 'clientName required' });
  try {
    const client = await db.addClient({ clinicID, clientName, contactInfo });
    res.status(201).json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/clinics', authenticateToken, async (req, res) => {
  try {
    const rows = await db.getClinics();
    res.json({ value: rows, Count: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clinics', authenticateToken, async (req, res) => {
  const { name, address } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const clinic = await db.addClinic({ name, address });
    res.status(201).json(clinic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/clinics/:id', authenticateToken, async (req, res) => {
  const { name, address } = req.body;
  const { id } = req.params;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const clinic = await db.updateClinic(id, { name, address });
    res.json(clinic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/joborders', authenticateToken, async (req, res) => {
  try {
    const rows = await db.getJobOrders();
    res.json({ value: rows, Count: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/api/joborders', authenticateToken, async (req, res) => {
  const { clientID, caseID, technicianID, patientName, timeAdded, dateAdded, jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, completionDate, note, remarks } = req.body;
  if (!clientID) {
    return res.status(400).json({ error: 'Missing required fields: clientID' });
  }
  try {
    const jobOrder = await db.addJobOrder({ clientID, caseID, technicianID, patientName, timeAdded, dateAdded, jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, completionDate, note, remarks });
    res.status(201).json(jobOrder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/joborders/recent', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const rows = await db.getRecentJobOrders(limit);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stats/dashboard', authenticateToken, async (req, res) => {
  try {
    const stats = await db.getDashboardStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Authentication endpoints ---
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = db.findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, inviteCode } = req.body;
  try {
    // Validate invite
    const invite = (db.getInvitations() || []).find(inv => inv.code === inviteCode && inv.email === email && (inv.status === 'pending' || !inv.status));
    if (!invite) return res.status(400).json({ error: 'Invalid or expired invitation' });

    // Check existing
    if (db.findUserByEmail(email)) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { id: `user_${Date.now()}`, name, email, password: hashedPassword, role: 'user', createdAt: new Date().toISOString() };
    db.addUser(newUser);
    db.updateInvitation(invite.code, { status: 'accepted' });

    const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.json({ token, user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = db.getUsers().find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
  // Token invalidation/blacklist not implemented for simplicity
  res.json({ message: 'Logged out' });
});

// NOTE: forgot-password endpoint implemented later with token generation

// Admin: create invitation
app.post('/api/auth/invite', authenticateToken, requireAdmin, (req, res) => {
  const { email, name } = req.body;
  if (!email || !name) return res.status(400).json({ error: 'email and name required' });
  const code = `invite_${Date.now()}_${Math.random().toString(36).substr(2,9)}`;
  const invite = { code, email, name, createdAt: Date.now(), expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, status: 'pending' };
  db.addInvitation(invite);
  res.json({ code });
});

// Admin: set mail configuration at runtime (in-memory). Use mode 'smtp' or 'gmail', or 'clear' to remove.
const { setMailConfig, getMailConfig } = require('./emailService');

app.post('/api/admin/mail-config', authenticateToken, requireAdmin, (req, res) => {
  const cfg = req.body || {};
  try {
    const applied = setMailConfig(cfg);
    return res.json({ ok: true, config: applied });
  } catch (err) {
    console.error('mail-config error', err && err.message ? err.message : err);
    return res.status(500).json({ ok: false, error: 'Failed to apply mail config' });
  }
});

app.get('/api/admin/mail-config', authenticateToken, requireAdmin, (req, res) => {
  try {
    const cfg = getMailConfig();
    return res.json({ ok: true, config: cfg });
  } catch (err) {
    console.error('mail-config get error', err && err.message ? err.message : err);
    return res.status(500).json({ ok: false, error: 'Failed to read mail config' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`HJM API listening on http://localhost:${port}`));

// --- Password reset endpoints ---
const crypto = require('crypto');
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.post('/api/auth/forgot-password', rateLimiter({ windowMs: 60 * 60 * 1000, max: 3 }), async (req, res) => {
  const { email } = req.body || {};
  // Basic input validation / sanitization
  const normalizedEmail = (email || '').toString().trim().toLowerCase();
  const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  if (!normalizedEmail || !emailRegex.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  try {
    const user = db.findUserByEmail(normalizedEmail);

    // User requested a reset. If the email is not registered, return an explicit error
    // so the UI can provide direct feedback (per product decision).
    if (!user) {
      console.log('Password reset requested for unknown email', { email: normalizedEmail, time: new Date().toISOString() });
      return res.status(400).json({ error: 'Email not registered' });
    }

    // Generate a one-time token and persist it
    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = Date.now() + 60 * 60 * 1000; // 1 hour

    // Persist token for later validation
    db.addPasswordReset({ token, email: user.email, expiresAt });

    // Attempt to send email; build dynamic reset link and allow template overrides via env
    try {
      const resetLink = `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(user.email)}`;

      const emailOpts = {
        to: user.email,
        name: user.name,
        resetLink,
        templateVars: {
          appName: process.env.APP_NAME || 'HJM Dental Laboratory'
        }
      };

      // Allow optional overrides via environment variables
      if (process.env.RESET_EMAIL_SUBJECT) emailOpts.subject = process.env.RESET_EMAIL_SUBJECT;
      if (process.env.RESET_EMAIL_HTML) emailOpts.htmlTemplate = process.env.RESET_EMAIL_HTML;
      if (process.env.RESET_EMAIL_TEXT) emailOpts.textTemplate = process.env.RESET_EMAIL_TEXT;

      const result = await emailService.sendPasswordResetEmail(emailOpts);
      if (!result || !result.ok) {
        console.error('Password reset email failed', result && result.error ? result.error : result);
      }
    } catch (err) {
      console.error('Error when sending password reset email:', err && err.message ? err.message : err);
    }

    // Log the event for monitoring (no token in logs)
    console.log('Password reset requested for', { email: user.email, time: new Date().toISOString() });

    // In non-production return the dev reset link for testing (only when we created a token)
    if (process.env.NODE_ENV !== 'production') {
      const devLink = `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(user.email)}`;
      return res.json({ message: 'Reset link sent', resetLink: devLink });
    }

    return res.json({ message: 'If an account exists, a password reset link has been sent to the provided email address' });
  } catch (err) {
    console.error('forgot-password error', err && err.message ? err.message : err);
    // Do not expose internal errors
    return res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  const { token, password } = req.body;
  try {
    const reset = db.findPasswordReset(token);
    if (!reset || reset.expiresAt < Date.now()) return res.status(400).json({ error: 'Invalid or expired token' });

    // Basic server-side password strength validation
    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const updated = db.updateUserPassword(reset.email, hashed);
    if (!updated) return res.status(500).json({ error: 'Failed to update password' });

    db.removePasswordReset(token);
    res.json({ message: 'Password has been reset' });
  } catch (err) {
    console.error('reset-password error', err && err.message ? err.message : err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Validate a reset token belongs to an email and is not expired
app.post('/api/auth/validate-reset', async (req, res) => {
  const token = (req.body.token || '').toString();
  const email = (req.body.email || '').toString().trim().toLowerCase();

  if (!token) return res.status(400).json({ valid: false, error: 'Missing token' });
  if (!email) return res.status(400).json({ valid: false, error: 'Missing email' });

  try {
    const reset = db.findPasswordReset(token);
    if (!reset) return res.status(400).json({ valid: false, error: 'Invalid or expired token' });
    if (reset.expiresAt < Date.now()) return res.status(400).json({ valid: false, error: 'Invalid or expired token' });
    if ((reset.email || '').toLowerCase() !== email.toLowerCase()) return res.status(400).json({ valid: false, error: 'Token does not match email' });

    return res.json({ valid: true, email: reset.email });
  } catch (err) {
    console.error('validate-reset error', err && err.message ? err.message : err);
    return res.status(500).json({ valid: false, error: 'Internal server error' });
  }
});
