/**
 * Middleware exports
 * Central export point for all middleware modules
 */

const {
  authenticateToken,
  authenticateStreamTicket,
  issueStreamTicket,
  requireAdmin,
  requireSysAdmin,
  requireLabRead,
  requireCaseWrite,
  requireRole
} = require('./auth.middleware');

const {
  authRateLimiter,
  passwordResetRateLimiter,
  generalApiRateLimiter,
  createRateLimiter
} = require('./rateLimiter.middleware');

const {
  requestLogger,
  simpleRequestLogger,
  sanitizeSensitiveData
} = require('./requestLogger.middleware');

const {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  handleUnhandledRejection,
  handleUncaughtException
} = require('./errorHandler.middleware');

const {
  configureHelmet,
  configureCors,
  sanitizeInput,
  requestSizeLimit,
  securityHeaders
} = require('./security.middleware');

module.exports = {
  // Authentication middleware
  authenticateToken,
  authenticateStreamTicket,
  issueStreamTicket,
  requireAdmin,
  requireSysAdmin,
  requireLabRead,
  requireCaseWrite,
  requireRole,
  
  // Rate limiting middleware
  authRateLimiter,
  passwordResetRateLimiter,
  generalApiRateLimiter,
  createRateLimiter,
  
  // Request logging middleware
  requestLogger,
  simpleRequestLogger,
  sanitizeSensitiveData,
  
  // Error handling middleware
  errorHandler,
  notFoundHandler,
  asyncHandler,
  handleUnhandledRejection,
  handleUncaughtException,
  
  // Security middleware
  configureHelmet,
  configureCors,
  sanitizeInput,
  requestSizeLimit,
  securityHeaders
};
