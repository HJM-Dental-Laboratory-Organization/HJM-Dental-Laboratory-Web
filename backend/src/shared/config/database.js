/**
 * Database configuration
 * Centralizes all database-related configuration settings
 */

module.exports = {
  // Connection pool settings
  pool: {
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT) || 10,
    queueLimit: parseInt(process.env.DB_QUEUE_LIMIT) || 0,
    connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT) || 10000,
    idleTimeout: parseInt(process.env.DB_IDLE_TIMEOUT) || 60000
  },

  // Retry settings
  retry: {
    maxRetries: parseInt(process.env.DB_MAX_RETRIES) || 5,
    initialDelay: parseInt(process.env.DB_RETRY_INITIAL_DELAY) || 1000,
    maxDelay: parseInt(process.env.DB_RETRY_MAX_DELAY) || 30000
  },

  // Monitoring settings
  monitoring: {
    enabled: process.env.DB_MONITORING_ENABLED !== 'false',
    interval: parseInt(process.env.DB_MONITORING_INTERVAL) || 300000, // 5 minutes
    warningThreshold: parseFloat(process.env.DB_WARNING_THRESHOLD) || 0.8 // 80% capacity
  },

  // Connection settings
  connection: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'dental_lab_db',
    charset: process.env.DB_CHARSET || 'utf8mb4',
    timezone: process.env.DB_TIMEZONE || 'Z'
  }
};
