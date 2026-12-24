const path = require('path');
const fs = require('fs');
const express = require('express');
const compression = require('compression');

const {
  configureHelmet,
  configureCors,
  sanitizeInput,
  requestSizeLimit,
  requestLogger,
  generalApiRateLimiter,
  authenticateToken,
  authenticateStreamTicket,
  issueStreamTicket,
  notFoundHandler,
  errorHandler
} = require('./shared/middleware');
const { isClientRole } = require('./shared/constants/roles');

const { sendSuccess, sendError } = require('./shared/utils/response');
const { getPool } = require('./shared/database/connection');
const { addSseClient } = require('./shared/utils/eventStream');

// Feature routes
const authRoutes = require('./features/auth/auth.routes');
const clientRoutes = require('./features/clients/client.routes');
const clinicRoutes = require('./features/clinics/clinic.routes');
const dashboardRoutes = require('./features/dashboard/dashboard.routes');
const invitationRoutes = require('./features/invitations/invitation.routes');
const jobOrderRoutes = require('./features/jobOrders/jobOrder.routes');
const paymentRoutes = require('./features/payments/payment.routes');
const pickupRoutes = require('./features/pickups/pickup.routes');
const systemRoutes = require('./features/system/system.routes');
const userRoutes = require('./features/users/user.routes');

const app = express();

// 1. Security & Transport Middleware
app.use(configureHelmet());
app.use(configureCors());
app.use(
  compression({
    filter: (req, res) => {
      if (req.path.startsWith('/api/events/stream')) return false;
      return compression.filter(req, res);
    },
  })
);
app.use(requestSizeLimit('10mb'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(sanitizeInput);

// 2. Request Logging & Rate Limiting (skip noisy logging/rate-limiting in test mode)
if (process.env.NODE_ENV !== 'test') {
  app.use(requestLogger);
  app.use('/api', generalApiRateLimiter);
}

// 3. Health Check Endpoints (liveness + DB ping; detailed stats live on /api/system/health)
const healthHandler = async (req, res) => {
  try {
    await getPool().query('SELECT 1');
    return sendSuccess(
      res,
      {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: { connected: true },
      },
      200,
    );
  } catch {
    return sendSuccess(
      res,
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        database: { connected: false },
      },
      503,
    );
  }
};

const liveHandler = (req, res) =>
  sendSuccess(res, { status: 'alive', uptime: Math.round(process.uptime()) }, 200);

app.get('/health/live', liveHandler);
app.get('/api/health/live', liveHandler);
app.get('/health/ready', healthHandler);
app.get('/api/health/ready', healthHandler);
app.get('/health', healthHandler);
app.get('/api/health', healthHandler);

// 4. Feature API Routes
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/clinics', clinicRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/stats/dashboard', dashboardRoutes); // Legacy alias
app.use('/api/invitations', invitationRoutes);
app.use('/api/joborders', jobOrderRoutes);
app.use('/api/job-orders', jobOrderRoutes); // Frontend constants alias
app.use('/api/payments', paymentRoutes);
app.use('/api/pickups', pickupRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/users', userRoutes);

// Real-time SSE stream: issue short-lived one-time ticket, then connect without JWT in URL
app.post('/api/events/ticket', authenticateToken, (req, res) => {
  const ticket = issueStreamTicket(req.user);
  return sendSuccess(res, { ticket }, 200);
});

app.get('/api/events/stream', authenticateStreamTicket, (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write('event: connected\ndata: {"ok":true}\n\n');
  addSseClient(res, req.user);
});

// Notifications endpoint for dashboard alerts (SQL-scoped & indexed)
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const clientScoped = isClientRole(req.user) && req.user?.clientID;
    const clientFilter = clientScoped ? ' AND j.clientID = ?' : '';
    const clientParams = clientScoped ? [Number(req.user.clientID)] : [];

    const dueSql = `
      SELECT j.jobOrderID, j.clientID, j.patientName, j.jobOrderStatus, j.dueDate,
             c.clientName AS client_name
      FROM joborder j
      LEFT JOIN client c ON c.clientID = j.clientID
      WHERE j.archivedAt IS NULL
        AND j.jobOrderStatus IN ('new', 'needs-review', 'in-progress', 'in progress', 'accepted')
        AND j.dueDate IS NOT NULL
        AND j.dueDate <= DATE_ADD(NOW(), INTERVAL 1 DAY)
        ${clientFilter}
      ORDER BY j.dueDate ASC
      LIMIT ?`;

    const recentSql = `
      SELECT j.jobOrderID, j.clientID, j.patientName, j.jobOrderStatus, j.dateAdded,
             c.clientName AS client_name
      FROM joborder j
      LEFT JOIN client c ON c.clientID = j.clientID
      WHERE j.archivedAt IS NULL ${clientFilter}
      ORDER BY j.jobOrderID DESC
      LIMIT ?`;

    const [[dueRows], [recentRows]] = await Promise.all([
      pool.query(dueSql, [...clientParams, limit]),
      pool.query(recentSql, [...clientParams, limit]),
    ]);

    const nowMs = Date.now();
    const dueAlerts = dueRows.map((job) => {
      const isOverdue = new Date(job.dueDate).getTime() < nowMs;
      const who = job.patientName || 'Unnamed Patient';
      const clinic = job.client_name || `Client #${job.clientID}`;
      return {
        id: `due-${job.jobOrderID}`,
        case_id: `#${job.jobOrderID}`,
        title: isOverdue ? 'Overdue Case' : 'Due Within 24h',
        message: `${who} · ${clinic}`,
        status: isOverdue ? 'declined' : 'pending',
        dateAdded: job.dueDate,
      };
    });

    const recentAlerts = recentRows.map((job) => {
      const raw = String(job.jobOrderStatus || '').toLowerCase().trim();
      let status = 'pending';
      let title = 'Needs Review';
      if (['completed', 'complete', 'accepted', 'delivered'].includes(raw)) {
        status = 'ready';
        title = 'Completed & Ready';
      } else if (['in-progress', 'in progress'].includes(raw)) {
        status = 'accepted';
        title = 'In Production';
      } else if (['declined', 'cancelled', 'rejected'].includes(raw)) {
        status = 'declined';
        title = 'Case Declined';
      }
      const who = job.patientName || 'Unnamed Patient';
      const clinic = job.client_name || `Client #${job.clientID}`;
      return {
        id: job.jobOrderID,
        case_id: `#${job.jobOrderID}`,
        title,
        message: `${who} · ${clinic}`,
        status,
        dateAdded: job.dateAdded || null,
      };
    });

    const alerts = [...dueAlerts, ...recentAlerts].slice(0, limit);
    return sendSuccess(res, alerts, 200);
  } catch (err) {
    return sendError(res, err, req);
  }
});

// 5. Global Search Endpoint (/api/search?q=...) with SQL LIKE & LIMIT 20
app.get('/api/search', authenticateToken, async (req, res) => {
  try {
    const q = (req.query.q || '').toString().trim();
    if (!q) {
      return sendSuccess(res, { cases: [], clinics: [], clients: [] }, 200);
    }

    const pool = getPool();
    const like = `%${q}%`;
    const clientScoped = isClientRole(req.user) && req.user?.clientID;
    const caseWhere = clientScoped
      ? 'archivedAt IS NULL AND clientID = ? AND (CAST(jobOrderID AS CHAR) LIKE ? OR patientName LIKE ? OR jobOrderDescription LIKE ?)'
      : 'archivedAt IS NULL AND (CAST(jobOrderID AS CHAR) LIKE ? OR patientName LIKE ? OR jobOrderDescription LIKE ?)';
    const caseParams = clientScoped
      ? [Number(req.user.clientID), like, like, like]
      : [like, like, like];

    const [casesRes, clinicsRes, clientsRes] = await Promise.all([
      pool.query(
        `SELECT * FROM joborder WHERE ${caseWhere} ORDER BY jobOrderID DESC LIMIT 20`,
        caseParams,
      ),
      clientScoped
        ? Promise.resolve([[]])
        : pool.query(
            'SELECT * FROM clinic WHERE clinicName LIKE ? OR clinicAddress LIKE ? LIMIT 20',
            [like, like],
          ),
      clientScoped
        ? Promise.resolve([[]])
        : pool.query(
            'SELECT * FROM client WHERE clientName LIKE ? OR contactInfo LIKE ? LIMIT 20',
            [like, like],
          ),
    ]);

    return sendSuccess(
      res,
      {
        cases: casesRes[0] || [],
        clinics: clinicsRes[0] || [],
        clients: clientsRes[0] || [],
      },
      200,
    );
  } catch (error) {
    return sendError(res, error, req);
  }
});

// 6. Serve static frontend build in production with immutable cache on hashed assets
const frontendDistPath = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(
    '/assets',
    express.static(path.join(frontendDistPath, 'assets'), {
      maxAge: '1y',
      immutable: true,
    }),
  );
  app.use(
    express.static(frontendDistPath, {
      maxAge: 0,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        }
      },
    }),
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/health')) {
      return next();
    }
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    return res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// 7. 404 Not Found & Global Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

