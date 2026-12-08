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

// Services for composite endpoints (e.g., global search)
const JobOrderService = require('./features/jobOrders/jobOrder.service');
const ClinicService = require('./features/clinics/clinic.service');
const ClientService = require('./features/clients/client.service');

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

// Notifications endpoint for dashboard alerts (live from recent job orders)
app.get('/api/notifications', authenticateToken, async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const jobOrderService = new JobOrderService();
    const allOrders = await jobOrderService.getJobOrders();
    const isClient =
      ['client', 'dentist'].includes(String(req.user?.role || '').toLowerCase()) &&
      req.user?.clientID;
    const jobOrders = isClient
      ? (allOrders || []).filter((j) => Number(j.clientID) === Number(req.user.clientID))
      : allOrders;
    const nowMs = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const activeStatuses = new Set(['new', 'needs-review', 'in-progress', 'in progress', 'accepted']);

    const dueAlerts = (jobOrders || [])
      .filter((job) => {
        const raw = String(job.jobOrderStatus || '').toLowerCase().trim();
        if (!activeStatuses.has(raw) || !job.dueDate) return false;
        const dueMs = new Date(job.dueDate).getTime();
        return !isNaN(dueMs) && dueMs - nowMs <= dayMs;
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
      .map((job) => {
        const dueMs = new Date(job.dueDate).getTime();
        const isOverdue = dueMs < nowMs;
        const who = job.patientName || 'Unnamed Patient';
        const clinic = job.client_name || job.clinic_name || `Client #${job.clientID}`;
        return {
          id: `due-${job.jobOrderID}`,
          case_id: `#${job.jobOrderID}`,
          title: isOverdue ? 'Overdue Case' : 'Due Within 24h',
          message: `${who} · ${clinic}`,
          status: isOverdue ? 'declined' : 'pending',
          dateAdded: job.dueDate,
        };
      });

    const sorted = (jobOrders || [])
      .slice()
      .sort((a, b) => (b.jobOrderID || 0) - (a.jobOrderID || 0))
      .slice(0, limit);

    const recentAlerts = sorted.map((job) => {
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
      const clinic = job.client_name || job.clinic_name || `Client #${job.clientID}`;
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
    return sendSuccess(res, [], 200);
  }
});

// 5. Global Search Endpoint (/api/search?q=...)
app.get('/api/search', authenticateToken, async (req, res) => {
  try {
    const q = (req.query.q || '').toString().trim().toLowerCase();
    if (!q) {
      return sendSuccess(res, { cases: [], clinics: [], clients: [] }, 200);
    }

    const jobOrderService = new JobOrderService();
    const clinicService = new ClinicService();
    const clientService = new ClientService();

    const clientScoped = isClientRole(req.user) && req.user?.clientID;
    const [jobOrders, clinics, clients] = await Promise.all([
      jobOrderService.getJobOrders(
        clientScoped ? { clientID: Number(req.user.clientID) } : {},
      ),
      clientScoped ? Promise.resolve([]) : clinicService.getClinics(),
      clientScoped ? Promise.resolve([]) : clientService.getClients(),
    ]);

    const filteredCases = (jobOrders || []).filter((job) => {
      const caseNum = String(job.caseID || job.jobOrderID || '').toLowerCase();
      const patientName = (job.patientName || '').toLowerCase();
      const description = (job.jobOrderDescription || '').toLowerCase();
      return caseNum.includes(q) || patientName.includes(q) || description.includes(q);
    });

    const filteredClinics = (clinics || []).filter((clinic) => {
      const name = (clinic.clinicName || '').toLowerCase();
      const address = (clinic.clinicAddress || '').toLowerCase();
      return name.includes(q) || address.includes(q);
    });

    const filteredClients = (clients || []).filter((client) => {
      const name = (client.clientName || '').toLowerCase();
      const contact = (client.contactInfo || '').toLowerCase();
      return name.includes(q) || contact.includes(q);
    });

    return sendSuccess(res, {
      cases: filteredCases,
      clinics: filteredClinics,
      clients: filteredClients
    }, 200);
  } catch (error) {
    return sendError(res, error, req);
  }
});

// 6. Serve static frontend build in production if present
const frontendDistPath = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/health')) {
      return next();
    }
    return res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// 7. 404 Not Found & Global Error Handler
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

