const logger = require('../utils/logger');

/**
 * List of sensitive field names that should not be logged
 */
const SENSITIVE_FIELDS = [
  'password',
  'password_hash',
  'passwordHash',
  'newPassword',
  'oldPassword',
  'confirmPassword',
  'token',
  'accessToken',
  'refreshToken',
  'resetToken',
  'apiKey',
  'api_key',
  'secret',
  'creditCard',
  'credit_card',
  'cardNumber',
  'card_number',
  'cvv',
  'ssn',
  'social_security'
];

/**
 * Recursively sanitize an object by removing sensitive fields
 * 
 * @param {*} obj - Object to sanitize
 * @returns {*} Sanitized object
 */
function sanitizeSensitiveData(obj) {
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj !== 'object') {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeSensitiveData(item));
  }
  
  const sanitized = {};
  
  for (const [key, value] of Object.entries(obj)) {
    // Check if field name is sensitive
    const isSensitive = SENSITIVE_FIELDS.some(field => 
      key.toLowerCase().includes(field.toLowerCase())
    );
    
    if (isSensitive) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeSensitiveData(value);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
}

/**
 * Request logging middleware
 * Logs incoming requests with method, path, IP, timestamp, user ID (if authenticated),
 * response status, and duration
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
function requestLogger(req, res, next) {
  // Record start time
  const startTime = Date.now();
  
  // Store original end function
  const originalEnd = res.end;
  
  // Override res.end to capture response
  res.end = function(...args) {
    // Calculate duration
    const duration = Date.now() - startTime;
    
    // Prepare log data
    const fullPath = req.originalUrl || req.path;
    const logData = {
      method: req.method,
      path: fullPath,
      ip: req.ip || req.connection.remoteAddress,
      timestamp: new Date().toISOString(),
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('user-agent')
    };

    // Add user ID & role if authenticated
    if (req.user && req.user.userID) {
      logData.userId = req.user.userID;
      if (req.user.role) logData.role = req.user.role;
    }

    if (process.env.NODE_ENV !== 'test') {
      const time = new Date().toTimeString().slice(0, 8);
      const method = req.method.padEnd(6);
      const status = res.statusCode;
      const statusColor = status >= 500
        ? '\x1b[31m'
        : status >= 400
          ? '\x1b[33m'
          : status >= 300
            ? '\x1b[36m'
            : '\x1b[32m';
      const actor = req.user?.userID
        ? `user=${req.user.userID}(${req.user.role || 'user'})`
        : 'guest';
      const ms = `${duration}ms`.padStart(6);
      console.log(
        `\x1b[2m${time}\x1b[0m [\x1b[36mAUDIT\x1b[0m] `
        + `${method} ${fullPath.padEnd(36)} `
        + `${statusColor}${status}\x1b[0m \x1b[2m${ms}\x1b[0m  ${actor}`,
      );
    }
    
    // Add query parameters if present (sanitized)
    if (req.query && Object.keys(req.query).length > 0) {
      logData.query = sanitizeSensitiveData(req.query);
    }
    
    // Add request body if present (sanitized) - only for non-GET requests
    if (req.body && Object.keys(req.body).length > 0 && req.method !== 'GET') {
      logData.body = sanitizeSensitiveData(req.body);
    }
    
    // Log based on status code
    if (res.statusCode >= 500) {
      logger.error('Request completed with server error', logData);
    } else if (res.statusCode >= 400) {
      logger.warn('Request completed with client error', logData);
    } else {
      logger.info('Request completed successfully', logData);
    }
    
    // Call original end function
    originalEnd.apply(res, args);
  };
  
  next();
}

/**
 * Simple request logger that only logs basic information
 * Useful for health checks and other endpoints that don't need detailed logging
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
function simpleRequestLogger(req, res, next) {
  const startTime = Date.now();
  
  const originalEnd = res.end;
  
  res.end = function(...args) {
    const duration = Date.now() - startTime;
    
    logger.info(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
    
    originalEnd.apply(res, args);
  };
  
  next();
}

module.exports = {
  requestLogger,
  simpleRequestLogger,
  sanitizeSensitiveData
};
