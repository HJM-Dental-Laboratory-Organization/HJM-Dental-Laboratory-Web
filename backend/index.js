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

// Return list of users (uses underlying db implementation - file-backed or real DB)
app.get('/api/users', authenticateToken, (req, res) => {
  try {
    const users = db.getUsers();
    // Return minimal public fields
    const publicUsers = (users || []).map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role }));
    res.json({ success: true, data: publicUsers });
  } catch (err) {
    console.error('get users error', err && err.message ? err.message : err);
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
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

// --- File-backed dashboard & notifications (fallback when no real DB) ---
function readDashboardFile() {
  try {
    const p = path.join(__dirname, 'data', 'dashboard.json');
    if (!fs.existsSync(p)) return null;
    const raw = fs.readFileSync(p, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('readDashboardFile error', e && e.message ? e.message : e);
    return null;
  }
}

function writeDashboardFile(data) {
  try {
    const p = path.join(__dirname, 'data', 'dashboard.json');
    fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error('writeDashboardFile error', e && e.message ? e.message : e);
    return false;
  }
}

function relativeTimeFrom(ts) {
  const now = Date.now();
  const diff = Math.floor((now - new Date(ts).getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// Current updates
app.get('/api/dashboard/current-updates', authenticateToken, (req, res) => {
  const data = readDashboardFile();
  if (!data) return res.status(404).json({ success: false, error: { code: 'NO_DATA', message: 'No dashboard data available' } });

  const limit = Math.min(100, parseInt(req.query.limit || '10', 10) || 10);
  const offset = parseInt(req.query.offset || '0', 10) || 0;
  const role = req.user?.role;
  const userId = req.user?.id;

  let logs = data.activity_logs || [];
  if (role === 'dentist') {
    logs = logs.filter(l => {
      const c = (data.cases || []).find(cc => cc.id === l.case_id);
      return c && c.user_id === userId;
    });
  } else if (role === 'staff') {
    logs = logs.filter(l => {
      const c = (data.cases || []).find(cc => cc.id === l.case_id);
      return c && c.technician_id === userId;
    });
  }

  const sorted = logs.sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const page = sorted.slice(offset, offset + limit);

  const updates = page.map(r => {
    const actor = (data.users || []).find(u => u.id === r.user_id) || {};
    const actorName = actor.name || '';
    return {
      id: r.id,
      message: r.message,
      timestamp: new Date(r.created_at).toISOString(),
      relativeTime: relativeTimeFrom(r.created_at),
      status: r.status,
      actor: {
        id: actor.id,
        name: actorName,
        initials: (actorName || '').split(' ').map(s => s[0]).join('').substring(0,2).toUpperCase(),
        role: actor.role || null
      },
      caseId: r.case_id,
      actionType: r.action_type
    };
  });

  const total = logs.length;
  res.json({ success: true, data: { updates, meta: { autoRefreshInterval: 60, hasMore: offset + updates.length < total, nextOffset: offset + updates.length } } });
});

// Status overview
app.get('/api/dashboard/status-overview', authenticateToken, (req, res) => {
  const data = readDashboardFile();
  if (!data) return res.status(404).json({ success: false, error: { code: 'NO_DATA', message: 'No dashboard data available' } });

  const period = req.query.period || 'today';
  const role = req.user?.role;
  const userId = req.user?.id;

  const now = new Date();
  let startDate;
  switch (period) {
    case 'week': startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7); break;
    case 'month': startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()); break;
    case 'year': startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate()); break;
    case 'all': startDate = new Date(0); break;
    case 'today':
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  let cases = data.cases || [];
  if (role === 'dentist') cases = cases.filter(c => c.user_id === userId);
  if (role === 'staff') cases = cases.filter(c => c.technician_id === userId);

  cases = cases.filter(c => new Date(c.created_at) >= startDate);

  const counts = {};
  cases.forEach(c => { counts[c.status] = (counts[c.status] || 0) + 1; });
  const total = Object.values(counts).reduce((s,n) => s + n, 0);

  const breakdown = Object.keys(counts).map(s => ({ status: s, count: counts[s], percentage: total ? Math.round((counts[s] * 10000) / total) / 100 : 0, color: s === 'accepted' ? '#10b981' : s === 'pending' ? '#f59e0b' : '#ef4444' }));

  const summary = { totalCases: total, accepted: counts['accepted'] || 0, declined: counts['declined'] || 0, pending: counts['pending'] || 0 };
  const chartData = { labels: breakdown.map(b => b.status.charAt(0).toUpperCase() + b.status.slice(1)), values: breakdown.map(b => b.count), colors: breakdown.map(b => b.color) };

  res.json({ success: true, data: { summary, breakdown, chartData, period } });
});

// Daily cases
app.get('/api/dashboard/daily-cases', authenticateToken, (req, res) => {
  const data = readDashboardFile();
  if (!data) return res.status(404).json({ success: false, error: { code: 'NO_DATA', message: 'No dashboard data available' } });

  const days = Math.max(1, Math.min(90, parseInt(req.query.days || '10', 10)));
  const endDate = req.query.endDate ? new Date(req.query.endDate) : new Date();
  const end = new Date(Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (days - 1));

  const role = req.user?.role;
  const userId = req.user?.id;

  let cases = data.cases || [];
  if (role === 'dentist') cases = cases.filter(c => c.user_id === userId);
  if (role === 'staff') cases = cases.filter(c => c.technician_id === userId);

  // Build date map
  const map = {};
  for (let i = 0; i < days; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const key = d.toISOString().split('T')[0];
    map[key] = 0;
  }

  cases.forEach(c => {
    const day = new Date(c.created_at).toISOString().split('T')[0];
    if (day >= start.toISOString().split('T')[0] && day <= end.toISOString().split('T')[0]) {
      if (map[day] !== undefined) map[day] += 1;
    }
  });

  const dataArr = Object.keys(map).sort().map((day, idx) => ({ date: `D${idx+1}`, day, count: map[day], label: new Date(day).toLocaleString(undefined, { month: 'short', day: 'numeric' }) }));
  const total = dataArr.reduce((s, d) => s + d.count, 0);
  const average = dataArr.length ? Math.round((total / dataArr.length) * 10) / 10 : 0;
  const peak = dataArr.reduce((p, d) => (d.count > (p.count||0) ? d : p), { count: -1 });
  const half = Math.floor(dataArr.length / 2) || 1;
  const firstAvg = dataArr.slice(0, half).reduce((s, d) => s + d.count, 0) / half;
  const secondAvg = dataArr.slice(half).reduce((s, d) => s + d.count, 0) / Math.max(1, dataArr.length - half);
  let trend = 'stable';
  if (secondAvg > firstAvg * 1.05) trend = 'increasing';
  if (secondAvg < firstAvg * 0.95) trend = 'decreasing';

  res.json({ success: true, data: dataArr, meta: { period: `${days} days`, total, average, peak: { date: peak.day, count: peak.count }, trend } });
});

// --- Notifications endpoints (file-backed) ---
app.get('/api/notifications', authenticateToken, (req, res) => {
  const data = readDashboardFile();
  if (!data) return res.status(404).json({ success: false, error: { code: 'NO_DATA', message: 'No dashboard data available' } });

  const filter = (req.query.filter || 'all').toLowerCase();
  const unreadOnly = req.query.unreadOnly === 'true' || req.query.unreadOnly === true;
  const limit = Math.min(200, parseInt(req.query.limit || '20', 10));
  const role = req.user?.role;
  const userId = req.user?.id;

  let notes = data.notifications || [];
  if (role === 'dentist') notes = notes.filter(n => n.user_id === userId);
  if (role === 'staff') notes = notes.filter(n => n.user_id === userId || (n.case_id && (data.cases || []).some(c => c.id === n.case_id && c.technician_id === userId)));
  if (filter !== 'all') notes = notes.filter(n => n.status === filter);
  if (unreadOnly) notes = notes.filter(n => !n.is_read);

  const sorted = notes.sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, limit);
  const mapped = sorted.map(r => {
    const actor = (data.users || []).find(u => u.id === r.actor_id) || {};
    const actorName = actor.name || '';
    return {
      id: r.id,
      itemNumber: r.item_number,
      message: r.message,
      details: r.details,
      status: r.status,
      timestamp: new Date(r.created_at).toISOString(),
      relativeTime: relativeTimeFrom(r.created_at),
      isRead: r.is_read,
      caseId: r.case_id,
      actor: { id: actor.id, name: actorName, initials: (actorName || '').split(' ').map(s => s[0]).join('').substring(0,2).toUpperCase(), branch: actor.branch },
      reason: r.reason
    };
  });

  const total = notes.length;
  const unreadCount = (notes || []).filter(n => !n.is_read).length;
  const filters = {};
  (data.notifications || []).forEach(n => { filters[n.status] = (filters[n.status] || 0) + 1; });

  res.json({ success: true, data: { notifications: mapped, meta: { total, unreadCount, filters } } });
});

app.put('/api/notifications/:id/read', authenticateToken, (req, res) => {
  const data = readDashboardFile();
  if (!data) return res.status(404).json({ success: false, error: { code: 'NO_DATA', message: 'No dashboard data available' } });
  const id = parseInt(req.params.id, 10);
  const role = req.user?.role;
  const userId = req.user?.id;

  const idx = (data.notifications || []).findIndex(n => n.id === id);
  if (idx === -1) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Notification not found' } });
  const note = data.notifications[idx];
  if (role !== 'admin' && note.user_id !== userId) return res.status(403).json({ success: false, error: { code: 'FORBIDDEN', message: 'Not allowed' } });

  data.notifications[idx].is_read = true;
  writeDashboardFile(data);
  res.json({ success: true, notification: data.notifications[idx] });
});

app.put('/api/notifications/mark-all-read', authenticateToken, (req, res) => {
  const data = readDashboardFile();
  if (!data) return res.status(404).json({ success: false, error: { code: 'NO_DATA', message: 'No dashboard data available' } });
  const filter = req.body?.filter || 'all';
  const role = req.user?.role;
  const userId = req.user?.id;

  let count = 0;
  data.notifications = (data.notifications || []).map(n => {
    if (role !== 'admin' && n.user_id !== userId) return n;
    if (filter !== 'all' && n.status !== filter) return n;
    if (!n.is_read) { count++; n.is_read = true; }
    return n;
  });
  writeDashboardFile(data);
  res.json({ success: true, markedCount: count });
});

app.get('/api/notifications/unread-count', authenticateToken, (req, res) => {
  const data = readDashboardFile();
  if (!data) return res.status(404).json({ success: false, error: { code: 'NO_DATA', message: 'No dashboard data available' } });
  const role = req.user?.role;
  const userId = req.user?.id;
  const notes = data.notifications || [];
  let cnt = 0;
  if (role === 'admin') cnt = notes.filter(n => !n.is_read).length;
  else cnt = notes.filter(n => n.user_id === userId && !n.is_read).length;
  res.json({ success: true, data: { unreadCount: cnt } });
});
