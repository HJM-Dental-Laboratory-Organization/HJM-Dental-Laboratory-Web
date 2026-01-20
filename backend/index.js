const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db'); // Use file-based database (fallback)
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const emailService = require('./emailService');
const rateLimiter = require('./middleware/rateLimiter');
const { authenticateToken, requireAdmin } = require('./middleware/auth');
const MigrationRunner = require('./migrations/migrationRunner');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize migrations on startup
async function initializeMigrations() {
  try {
    const migrationRunner = new MigrationRunner({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'dental_lab_db'
    });

    await migrationRunner.connect();
    await migrationRunner.ensureMigrationsTable();
    
    console.log('\n📦 Running database migrations...\n');
    const result = await migrationRunner.runPendingMigrations();
    
    await migrationRunner.disconnect();
    
    if (result !== false) {
      console.log('✅ Database migrations completed successfully\n');
    }
  } catch (err) {
    console.error('⚠️  Migration initialization warning:', err.message);
    console.log('Note: Make sure MySQL is running and credentials in .env are correct\n');
  }
}

// Start migrations on app startup
// Use setTimeout to ensure migrations don't block server from starting
setTimeout(async () => {
  try {
    await initializeMigrations();
  } catch (err) {
    console.error('Migration error:', err.message);
  }
}, 100);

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
app.get('/api/users', authenticateToken, async (req, res) => {
  try {
    const users = await db.getUsers();
    // Return minimal public fields
    const publicUsers = (users || []).map(u => ({ userID: u.userID, username: u.username, email: u.email, role: u.role }));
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
    const user = await db.findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userID: user.userID, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.json({ token, user: { userID: user.userID, username: user.username, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, inviteCode } = req.body;
  try {
    // Validate invite
    const invitations = await db.getInvitations();
    const invite = (invitations || []).find(inv => inv.code === inviteCode && inv.email === email && (inv.status === 'pending' || !inv.status));
    if (!invite) return res.status(400).json({ error: 'Invalid or expired invitation' });

    // Check existing
    const existingUser = await db.findUserByEmail(email);
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = { username: email.split('@')[0], fullName: name, email, password_hash: hashedPassword, role: 'staff', status: 'active' };
    const createdUser = await db.addUser(newUser);
    await db.updateInvitation(invite.code, { status: 'accepted' });

    const token = jwt.sign({ userID: createdUser.userID, email: createdUser.email, role: createdUser.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.json({ token, user: { userID: createdUser.userID, username: createdUser.username, email: createdUser.email, role: createdUser.role } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const users = await db.getUsers();
    const user = users.find(u => u.userID === req.user.userID);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ userID: user.userID, username: user.username, email: user.email, role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/logout', authenticateToken, (req, res) => {
  // Token invalidation/blacklist not implemented for simplicity
  res.json({ message: 'Logged out' });
});

// NOTE: forgot-password endpoint implemented later with token generation

// Admin: create invitation
app.post('/api/auth/invite', authenticateToken, requireAdmin, async (req, res) => {
  const { email, name } = req.body;
  if (!email || !name) return res.status(400).json({ error: 'email and name required' });
  try {
    const code = `invite_${Date.now()}_${Math.random().toString(36).substr(2,9)}`;
    const invite = { code, email, status: 'pending', createdBy: req.user.username };
    await db.addInvitation(invite);
    res.json({ code });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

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
    const user = await db.findUserByEmail(normalizedEmail);

    // User requested a reset. If the email is not registered, return an explicit error
    // so the UI can provide direct feedback (per product decision).
    if (!user) {
      console.log('Password reset requested for unknown email', { email: normalizedEmail, time: new Date().toISOString() });
      return res.status(400).json({ error: 'Email not registered' });
    }

    // Generate a one-time token and persist it
    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Persist token for later validation
    await db.addPasswordReset({ token, email: user.email, expiresAt });

    // Attempt to send email; build dynamic reset link and allow template overrides via env
    try {
      const resetLink = `${FRONTEND_URL}/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(user.email)}`;

      const emailOpts = {
        to: user.email,
        name: user.fullName,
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
app.get('/api/dashboard/current-updates', authenticateToken, async (req, res) => {
  try {
    const limit = Math.min(100, parseInt(req.query.limit || '10', 10) || 10);
    const logs = await db.getRecentActivityLogs(limit);
    
    const formattedLogs = logs.map(log => ({
      id: log.id,
      case_id: log.case_id,
      user_id: null, // Would need user join
      action_type: log.action,
      message: log.message,
      status: 'OK',
      created_at: log.created_at
    }));

    res.json({
      success: true,
      data: formattedLogs,
      count: formattedLogs.length
    });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: err.message } });
  }
});

// Status overview
app.get('/api/dashboard/status-overview', authenticateToken, async (req, res) => {
  try {
    const breakdown = await db.getJobOrderStatusBreakdown();
    const stats = await db.getDashboardStats();
    
    const total = stats.totalCases || 0;
    
    const chartData = [
      { status: 'Accepted', count: stats.acceptedCount || 0, percentage: total ? Math.round((stats.acceptedCount * 10000) / total) / 100 : 0, color: '#39d98a' },
      { status: 'Declined', count: stats.declinedCount || 0, percentage: total ? Math.round((stats.declinedCount * 10000) / total) / 100 : 0, color: '#ff4d4f' },
      { status: 'Pending', count: stats.pendingCount || 0, percentage: total ? Math.round((stats.pendingCount * 10000) / total) / 100 : 0, color: '#ffb020' }
    ];

    const summary = {
      totalCases: total,
      accepted: stats.acceptedCount || 0,
      declined: stats.declinedCount || 0,
      pending: stats.pendingCount || 0
    };

    res.json({
      success: true,
      data: {
        summary,
        breakdown: chartData,
        chartData: {
          labels: chartData.map(c => c.status),
          values: chartData.map(c => c.count),
          colors: chartData.map(c => c.color)
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: err.message } });
  }
});

// Daily cases
app.get('/api/dashboard/daily-cases', authenticateToken, async (req, res) => {
  try {
    const days = Math.max(1, Math.min(90, parseInt(req.query.days || '10', 10)));
    const dailyStats = await db.getDailyCaseStats(days);
    
    const dataArr = dailyStats.map((stat, idx) => ({
      date: `D${idx + 1}`,
      day: stat.date,
      count: stat.count,
      label: new Date(stat.date + 'T00:00:00').toLocaleString(undefined, { month: 'short', day: 'numeric' })
    }));

    const total = dataArr.reduce((s, d) => s + d.count, 0);
    const average = dataArr.length ? Math.round((total / dataArr.length) * 10) / 10 : 0;
    const peak = dataArr.reduce((p, d) => (d.count > (p.count || 0) ? d : p), { count: -1 });
    
    const half = Math.floor(dataArr.length / 2) || 1;
    const firstHalf = dataArr.slice(0, half);
    const secondHalf = dataArr.slice(half);
    const firstAvg = firstHalf.reduce((s, d) => s + d.count, 0) / firstHalf.length;
    const secondAvg = secondHalf.length ? secondHalf.reduce((s, d) => s + d.count, 0) / secondHalf.length : 0;
    
    let trend = 'stable';
    if (secondAvg > firstAvg * 1.05) trend = 'increasing';
    if (secondAvg < firstAvg * 0.95) trend = 'decreasing';

    res.json({
      success: true,
      data: {
        daily: dataArr,
        stats: {
          total,
          average,
          peak: peak.count,
          trend
        },
        chart: {
          labels: dataArr.map(d => d.date),
          values: dataArr.map(d => d.count),
          dates: dataArr.map(d => d.label)
        }
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: err.message } });
  }
});

// --- Notifications endpoints (now using MySQL) ---
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const limit = Math.min(50, parseInt(req.query.limit || '10', 10) || 10);
    const logs = await db.getRecentActivityLogs(limit);
    
    const notifications = logs.map((log, idx) => ({
      id: idx + 1,
      user_id: null,
      case_id: log.case_id,
      message: log.message,
      status: 'pending',
      is_read: false,
      created_at: log.created_at
    }));

    res.json({ success: true, data: notifications, count: notifications.length });
  } catch (err) {
    res.status(500).json({ success: false, error: { code: 'DB_ERROR', message: err.message } });
  }
});

// --- Error handling middleware ---
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});
