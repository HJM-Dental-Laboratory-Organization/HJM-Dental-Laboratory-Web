const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

/**
 * Rate limiter for authentication endpoints (login, register)
 * Limits to 3 requests per hour per IP address
 */
const authRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 failed attempts per hour per IP
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many authentication attempts. Please try again later.'
    }
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  
  // Add Retry-After header
  skip: (req) => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
  handler: (req, res) => {
    const retryAfter = Math.ceil(req.rateLimit.resetTime / 1000 - Date.now() / 1000);
    
    // Log rate limit violation
    logger.warn('Auth rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method
    });
    
    res.status(429)
      .set('Retry-After', retryAfter)
      .json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many authentication attempts. Please try again later.',
          retryAfter
        }
      });
  },
  
  // Skip successful requests (optional - can be configured)
  skipSuccessfulRequests: false,
  skipFailedRequests: false
});

/**
 * Rate limiter for password reset endpoints
 * Limits to 3 requests per hour per email address
 */
const passwordResetRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 failed attempts per hour per IP
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many password reset attempts. Please try again later.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  
  // Use email as the key for rate limiting (per email instead of per IP)
  keyGenerator: (req) => {
    // Use email from request body if available, otherwise fall back to IP
    return req.body?.email || req.ip;
  },
  
  skip: (req) => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
  handler: (req, res) => {
    const retryAfter = Math.ceil(req.rateLimit.resetTime / 1000 - Date.now() / 1000);
    
    // Log rate limit violation
    logger.warn('Password reset rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      email: req.body?.email // Log email if present (for security monitoring)
    });
    
    res.status(429)
      .set('Retry-After', retryAfter)
      .json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many password reset attempts. Please try again later.',
          retryAfter
        }
      });
  }
});

/**
 * General API rate limiter
 * Limits to 100 requests per 15 minutes per IP address
 */
const generalApiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please try again later.'
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
  
  skip: (req) => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
  handler: (req, res) => {
    const retryAfter = Math.ceil(req.rateLimit.resetTime / 1000 - Date.now() / 1000);
    
    // Log rate limit violation
    logger.warn('General API rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      method: req.method,
      userId: req.user?.userID
    });
    
    res.status(429)
      .set('Retry-After', retryAfter)
      .json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests. Please try again later.',
          retryAfter
        }
      });
  }
});

/**
 * Create a custom rate limiter with specific options
 * 
 * @param {Object} options - Rate limiter options
 * @param {number} options.windowMs - Time window in milliseconds
 * @param {number} options.max - Maximum number of requests per window
 * @param {string} options.message - Error message
 * @returns {Function} Express middleware function
 */
function createRateLimiter(options = {}) {
  const {
    windowMs = 15 * 60 * 1000,
    max = 100,
    message = 'Too many requests'
  } = options;
  
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message
      }
    },
    standardHeaders: true,
    legacyHeaders: false,
    
    skip: (req) => process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test',
  handler: (req, res) => {
      const retryAfter = Math.ceil(req.rateLimit.resetTime / 1000 - Date.now() / 1000);
      
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        path: req.path,
        method: req.method,
        userId: req.user?.userID,
        windowMs,
        max
      });
      
      res.status(429)
        .set('Retry-After', retryAfter)
        .json({
          success: false,
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message,
            retryAfter
          }
        });
    }
  });
}

module.exports = {
  authRateLimiter,
  passwordResetRateLimiter,
  generalApiRateLimiter,
  createRateLimiter
};
