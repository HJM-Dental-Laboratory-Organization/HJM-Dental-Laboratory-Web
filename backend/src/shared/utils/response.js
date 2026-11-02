const logger = require('./logger');

/**
 * Send standardized success response
 * @param {Object} res - Express response object
 * @param {*} data - Response data
 * @param {number} statusCode - HTTP status code (default: 200)
 * @param {string} message - Optional success message
 */
function sendSuccess(res, data, statusCode = 200, message = null) {
  const response = {
    success: true,
    data
  };
  
  if (message) {
    response.message = message;
  }
  
  return res.status(statusCode).json(response);
}

/**
 * Send standardized error response
 * @param {Object} res - Express response object
 * @param {Error} error - Error object
 * @param {Object} req - Express request object (optional, for logging)
 */
function sendError(res, error, req = null) {
  // Default error values
  const statusCode = error.statusCode || 500;
  const isOperational = error.isOperational || false;
  
  // Log error with context
  const logContext = {
    message: error.message,
    statusCode,
    isOperational,
    ...(req && {
      method: req.method,
      path: req.path,
      ip: req.ip,
      userId: req.user?.userID
    })
  };
  
  if (statusCode >= 500) {
    logger.error('Server error', {
      ...logContext,
      stack: error.stack
    });
  } else {
    logger.warn('Client error', logContext);
  }
  
  // Prepare error response
  const errorResponse = {
    success: false,
    error: {
      code: error.name || 'ERROR',
      message: (error.code === 'ECONNREFUSED' || (error.message && error.message.includes('ECONNREFUSED')) || error.name === 'AggregateError')
        ? 'Database connection failed: MySQL service is not running on localhost:3306. Please start MySQL.'
        : (error.message || 'An error occurred')
    }
  };
  
  // Add validation details if present
  if (error.details) {
    errorResponse.error.details = error.details;
  }
  
  // In production, don't expose internal error details
  if (process.env.NODE_ENV === 'production' && !isOperational) {
    errorResponse.error.message = 'An unexpected error occurred';
    delete errorResponse.error.details;
  }
  
  return res.status(statusCode).json(errorResponse);
}

/**
 * Send paginated response
 * @param {Object} res - Express response object
 * @param {Array} data - Array of items
 * @param {Object} pagination - Pagination metadata
 * @param {number} pagination.page - Current page number
 * @param {number} pagination.limit - Items per page
 * @param {number} pagination.total - Total number of items
 */
function sendPaginatedResponse(res, data, pagination) {
  const { page, limit, total } = pagination;
  const totalPages = Math.ceil(total / limit);
  
  return sendSuccess(res, data, 200, null, {
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  });
}

/**
 * Format standardized response object (for use in controllers)
 * @param {*} data - Response data
 * @param {string} message - Optional message
 * @returns {Object} Formatted response object
 */
function formatSuccessResponse(data, message = null) {
  const response = {
    success: true,
    data
  };
  
  if (message) {
    response.message = message;
  }
  
  return response;
}

/**
 * Format standardized error object (for use in controllers)
 * @param {string} code - Error code
 * @param {string} message - Error message
 * @param {*} details - Optional error details
 * @returns {Object} Formatted error object
 */
function formatErrorResponse(code, message, details = null) {
  const response = {
    success: false,
    error: {
      code,
      message
    }
  };
  
  if (details) {
    response.error.details = details;
  }
  
  return response;
}

module.exports = {
  sendSuccess,
  sendError,
  sendPaginatedResponse,
  formatSuccessResponse,
  formatErrorResponse
};
