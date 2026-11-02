const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

// Connection pool configuration
const poolConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'dental_lab_db',
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: parseInt(process.env.DB_QUEUE_LIMIT) || 0,
  connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT) || 10000,
  idleTimeout: parseInt(process.env.DB_IDLE_TIMEOUT) || 60000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
};

// Create connection pool
let pool = null;

/**
 * Initialize database connection pool
 * @returns {Promise<mysql.Pool>}
 */
function createPool() {
  if (pool) {
    return pool;
  }

  pool = mysql.createPool(poolConfig);

  // Log pool creation
  logger.info('Database connection pool created', {
    host: poolConfig.host,
    database: poolConfig.database,
    connectionLimit: poolConfig.connectionLimit
  });

  // Monitor pool events
  pool.on('connection', (connection) => {
    logger.debug('New database connection established', {
      threadId: connection.threadId
    });
  });

  pool.on('acquire', (connection) => {
    logger.debug('Connection acquired from pool', {
      threadId: connection.threadId
    });
  });

  pool.on('release', (connection) => {
    logger.debug('Connection released back to pool', {
      threadId: connection.threadId
    });
  });

  return pool;
}

/**
 * Get database connection pool
 * @returns {mysql.Pool}
 */
function getPool() {
  if (!pool) {
    return createPool();
  }
  return pool;
}

/**
 * Test database connection with retry logic
 * @param {number} maxRetries - Maximum number of retry attempts
 * @param {number} initialDelay - Initial delay in milliseconds
 * @returns {Promise<boolean>}
 */
async function testConnection(maxRetries = 5, initialDelay = 1000) {
  let retries = 0;
  let delay = initialDelay;

  while (retries < maxRetries) {
    try {
      const connection = await getPool().getConnection();
      await connection.ping();
      connection.release();
      
      logger.info('Database connection test successful');
      return true;
    } catch (error) {
      retries++;
      
      if (retries >= maxRetries) {
        logger.error('Database connection test failed after max retries', {
          error: error.message,
          retries,
          maxRetries
        });
        throw error;
      }

      logger.warn('Database connection test failed, retrying...', {
        error: error.message,
        attempt: retries,
        maxRetries,
        nextRetryIn: delay
      });

      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, delay));
      delay *= 2;
    }
  }

  return false;
}

/**
 * Execute query with automatic retry on connection errors
 * @param {string} sql - SQL query
 * @param {Array} params - Query parameters
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise<Array>}
 */
async function executeWithRetry(sql, params = [], maxRetries = 3) {
  let retries = 0;
  let lastError;

  while (retries < maxRetries) {
    try {
      const [rows] = await getPool().execute(sql, params);
      return rows;
    } catch (error) {
      lastError = error;
      retries++;

      // Only retry on connection errors
      const isConnectionError = 
        error.code === 'ECONNREFUSED' ||
        error.code === 'ETIMEDOUT' ||
        error.code === 'PROTOCOL_CONNECTION_LOST' ||
        error.code === 'ER_CON_COUNT_ERROR';

      if (!isConnectionError || retries >= maxRetries) {
        logger.error('Query execution failed', {
          error: error.message,
          code: error.code,
          sql: sql.substring(0, 100),
          retries
        });
        throw error;
      }

      logger.warn('Query failed due to connection error, retrying...', {
        error: error.message,
        code: error.code,
        attempt: retries,
        maxRetries
      });

      // Wait before retry with exponential backoff
      await new Promise(resolve => setTimeout(resolve, 1000 * retries));
    }
  }

  throw lastError;
}

/**
 * Get pool statistics for monitoring
 * @returns {Object}
 */
function getPoolStats() {
  if (!pool) {
    return {
      totalConnections: 0,
      activeConnections: 0,
      idleConnections: 0,
      queuedRequests: 0
    };
  }

  const poolStats = pool.pool;
  
  return {
    totalConnections: poolStats._allConnections.length,
    activeConnections: poolStats._allConnections.length - poolStats._freeConnections.length,
    idleConnections: poolStats._freeConnections.length,
    queuedRequests: poolStats._connectionQueue.length,
    connectionLimit: poolConfig.connectionLimit
  };
}

/**
 * Log pool statistics
 */
function logPoolStats() {
  const stats = getPoolStats();
  
  logger.info('Database pool statistics', stats);

  // Warn if pool is near capacity
  if (stats.activeConnections >= stats.connectionLimit * 0.8) {
    logger.warn('Database pool nearing capacity', {
      activeConnections: stats.activeConnections,
      connectionLimit: stats.connectionLimit,
      utilizationPercent: Math.round((stats.activeConnections / stats.connectionLimit) * 100)
    });
  }

  // Warn if requests are queued
  if (stats.queuedRequests > 0) {
    logger.warn('Database requests are queued', {
      queuedRequests: stats.queuedRequests
    });
  }
}

/**
 * Close database connection pool gracefully
 * @returns {Promise<void>}
 */
async function closePool() {
  if (!pool) {
    return;
  }

  try {
    logger.info('Closing database connection pool...');
    await pool.end();
    pool = null;
    logger.info('Database connection pool closed successfully');
  } catch (error) {
    logger.error('Error closing database connection pool', {
      error: error.message
    });
    throw error;
  }
}

// Start periodic pool monitoring (every 5 minutes)
if (process.env.NODE_ENV !== 'test') {
  setInterval(() => {
    logPoolStats();
  }, 5 * 60 * 1000);
}

module.exports = {
  createPool,
  getPool,
  testConnection,
  executeWithRetry,
  getPoolStats,
  logPoolStats,
  closePool
};
