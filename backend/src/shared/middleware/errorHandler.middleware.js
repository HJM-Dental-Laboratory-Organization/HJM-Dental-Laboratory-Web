const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');

/**
 * Global error handling middleware
 * Catches all errors thrown in the application and returns standardized error responses
 * 
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
function errorHandler(err, req, res, next) {
  // Default error values
  let statusCode = 500;
  let errorCode = 'INTERNAL_ERROR';
  let errorMessage = 'An unexpected error occurred';
  let errorDetails = null;
  
  // Check if error is operational (expected error)
  const isOperational = err.isOperational || false;
  
  // If it's an AppError or has statusCode, use those values
  if (err instanceof AppError || err.statusCode) {
    statusCode = err.statusCode || 500;
    errorCode = err.name || errorCode;
    errorMessage = err.message || errorMessage;
    
    // Include validation details if present
    if (err.details) {
      errorDetails = err.details;
    }
  }
  
  // Prepare log context
  const logContext = {
    error: err.message,
    statusCode,
    isOperational,
    method: req.method,
    path: req.path,
    ip: req.ip,
    userId: req.user?.userID,
    userAgent: req.get('user-agent')
  };
  
  // Log error with appropriate level
  if (statusCode >= 500) {
    // Server errors - log with full stack trace
    logger.error('Server error occurred', {
      ...logContext,
      stack: err.stack,
      errorName: err.name
    });
  } else if (statusCode >= 400) {
    // Client errors - log as warning without stack trace
    logger.warn('Client error occurred', logContext);
  }
  
  // Prepare error response
  const errorResponse = {
    success: false,
    error: {
      code: errorCode,
      message: errorMessage
    }
  };
  
  // Add validation details if present
  if (errorDetails) {
    errorResponse.error.details = errorDetails;
  }
  
  // In production, protect internal error details
  if (process.env.NODE_ENV === 'production' && !isOperational) {
    errorResponse.error.message = 'An unexpected error occurred';
    errorResponse.error.code = 'INTERNAL_ERROR';
    delete errorResponse.error.details;
  }
  
  // Add Retry-After header for rate limit errors
  if (err.retryAfter) {
    res.set('Retry-After', err.retryAfter);
    errorResponse.error.retryAfter = err.retryAfter;
  }
  
  // Send error response
  res.status(statusCode).json(errorResponse);
}

/**
 * Middleware to handle 404 Not Found errors
 * Should be placed after all route handlers
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
function notFoundHandler(req, res, next) {
  const error = new AppError(`Route not found: ${req.method} ${req.path}`, 404);
  error.name = 'NOT_FOUND';
  next(error);
}

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors and pass them to error handler
 * 
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Wrapped function
 * 
 * @example
 * router.get('/users', asyncHandler(async (req, res) => {
 *   const users = await userService.getUsers();
 *   res.json(users);
 * }));
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Handle unhandled promise rejections
 * Should be set up in server.js
 */
function handleUnhandledRejection() {
  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Promise Rejection', {
      reason: reason instanceof Error ? reason.message : reason,
      stack: reason instanceof Error ? reason.stack : undefined,
      promise
    });
    
    // In production, you might want to exit the process
    if (process.env.NODE_ENV === 'production') {
      logger.error('Shutting down due to unhandled promise rejection');
      process.exit(1);
    }
  });
}

/**
 * Handle uncaught exceptions
 * Should be set up in server.js
 */
function handleUncaughtException() {
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', {
      error: error.message,
      stack: error.stack
    });
    
    // Exit the process - uncaught exceptions leave the app in an undefined state
    logger.error('Shutting down due to uncaught exception');
    process.exit(1);
  });
}

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  handleUnhandledRejection,
  handleUncaughtException
};
