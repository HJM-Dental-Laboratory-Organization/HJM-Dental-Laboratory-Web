require('dotenv').config();

const app = require('./app');
const logger = require('./shared/utils/logger');
const {
  startDevMailpit,
  stopDevMailpit,
  startOutboxWorker,
  stopOutboxWorker,
} = require('./shared/utils/mailer');
const { closeAllSseClients } = require('./shared/utils/eventStream');
const { createPool, testConnection, closePool } = require('./shared/database/connection');
const {
  handleUnhandledRejection,
  handleUncaughtException
} = require('./shared/middleware');
const MigrationRunner = require('../migrations/migrationRunner');

// Register process-level error handlers
handleUncaughtException();
handleUnhandledRejection();

const PORT = parseInt(process.env.PORT, 10) || 5000;

/**
 * Run pending database migrations on startup
 */
async function runStartupMigrations() {
  const migrationRunner = new MigrationRunner({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'dental_lab_db'
  });

  try {
    await migrationRunner.connect();
    await migrationRunner.ensureMigrationsTable();
    await migrationRunner.runPendingMigrations();
  } catch (error) {
    logger.warn('Startup migration check skipped or failed', {
      error: error?.message || error?.code || String(error),
      code: error?.code || 'UNKNOWN',
    });
  } finally {
    await migrationRunner.disconnect();
  }
}

/**
 * Initialize database and start Express server
 */
function validateProductionConfig() {
  if (process.env.NODE_ENV !== 'production') return;
  const jwtSecret = process.env.JWT_SECRET || '';
  if (jwtSecret.length < 32) {
    throw new Error('Production JWT_SECRET must be at least 32 characters');
  }
  const corsOrigins = String(process.env.CORS_ORIGINS || '').trim();
  if (!corsOrigins || corsOrigins.includes('*')) {
    throw new Error('Production CORS_ORIGINS must list explicit origins (no *)');
  }
}

async function startServer() {
  validateProductionConfig();
  // Initialize connection pool
  createPool();

  // Verify DB connectivity & run migrations (non-blocking if DB is temporarily offline in dev)
  try {
    await testConnection(5, 1000);
    if (process.env.AUTO_MIGRATE !== 'false') {
      await runStartupMigrations();
    }
  } catch (error) {
    logger.warn('Database is not reachable at startup. API will retry on incoming requests.', {
      error: error.message
    });
  }

  const server = app.listen(PORT, () => {
    startDevMailpit();
    startOutboxWorker();
    logger.info(`HJM Dental Laboratory API listening on http://localhost:${PORT}`, {
      port: PORT,
      environment: process.env.NODE_ENV || 'development'
    });
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    stopDevMailpit();
    stopOutboxWorker();
    closeAllSseClients();
    const forceTimer = setTimeout(() => {
      logger.error('Graceful shutdown timed out; forcing exit.');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    server.close(async () => {
      try {
        await closePool();
        process.exit(0);
      } catch (err) {
        process.exit(1);
      }
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };

