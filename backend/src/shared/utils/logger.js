const winston = require('winston');
const path = require('path');

const HTTP_LOG_MESSAGES = new Set([
  'Request completed successfully',
  'Request completed with client error',
  'Request completed with server error',
]);

const formatCompactMeta = (meta) => {
  const entries = Object.entries(meta);
  if (entries.length === 0) return '';
  const pairs = entries.map(([k, v]) => {
    const val = typeof v === 'object' ? JSON.stringify(v) : v;
    return `${k}=${val}`;
  });
  return ` \x1b[2m(${pairs.join(', ')})\x1b[0m`;
};

const suppressHttpConsole = winston.format((info) => {
  if (HTTP_LOG_MESSAGES.has(info.message)) return false;
  return info;
});

const LEVEL_COLORS = {
  error: '\x1b[31m',
  warn: '\x1b[33m',
  info: '\x1b[32m',
  debug: '\x1b[36m',
};

// File log format (full structured JSON metadata)
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }
    if (stack) log += `\n${stack}`;
    return log;
  })
);

// Clean console format with deterministic ANSI colors
const consoleFormat = winston.format.combine(
  suppressHttpConsole(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    const color = LEVEL_COLORS[level] || '\x1b[37m';
    const ts = `\x1b[2m${timestamp}\x1b[0m`;
    const tag = `${color}${level.toUpperCase().padEnd(5)}\x1b[0m`;
    const metaStr = formatCompactMeta(meta);
    let log = `${ts} [${tag}] ${message}${metaStr}`;
    if (stack) log += `\n${stack}`;
    return log;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  transports: [
    new winston.transports.Console({ format: consoleFormat }),
    // File transport for all logs
    new winston.transports.File({
      filename: path.join('logs', 'app.log'),
      maxsize: 10485760, // 10MB
      maxFiles: 5,
      tailable: true
    }),
    // File transport for error logs
    new winston.transports.File({
      filename: path.join('logs', 'error.log'),
      level: 'error',
      maxsize: 10485760, // 10MB
      maxFiles: 5,
      tailable: true
    })
  ],
  // Handle uncaught exceptions
  exceptionHandlers: [
    new winston.transports.File({
      filename: path.join('logs', 'exceptions.log'),
      maxsize: 10485760,
      maxFiles: 5
    })
  ],
  // Handle unhandled promise rejections
  rejectionHandlers: [
    new winston.transports.File({
      filename: path.join('logs', 'rejections.log'),
      maxsize: 10485760,
      maxFiles: 5
    })
  ]
});

// Create a stream for Morgan HTTP logger integration
logger.stream = {
  write: (message) => {
    logger.info(message.trim());
  }
};

module.exports = logger;
