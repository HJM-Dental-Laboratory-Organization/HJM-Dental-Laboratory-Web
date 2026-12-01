const jwt = require('jsonwebtoken');
const { AuthenticationError, AuthorizationError } = require('../utils/errors');
const logger = require('../utils/logger');

/**
 * Middleware to authenticate JWT token
 * Verifies the token in the Authorization header and attaches user data to req.user
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
async function authenticateToken(req, res, next) {
  try {
    // Extract token from Authorization header or query param (for SSE EventSource)
    const authHeader = req.headers.authorization;
    let token = null;

    if (authHeader) {
      const parts = authHeader.split(' ');
      if (parts.length !== 2 || parts[0] !== 'Bearer') {
        throw new AuthenticationError('Invalid authorization header format. Use: Bearer <token>');
      }
      token = parts[1];
    } else if (req.query && typeof req.query.token === 'string' && req.query.token.trim()) {
      token = req.query.token.trim();
    }

    if (!token) {
      throw new AuthenticationError('Authentication token required');
    }
    
    // Verify token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      logger.error('JWT_SECRET environment variable not set');
      throw new Error('Server configuration error');
    }
    
    try {
      const decoded = jwt.verify(token, jwtSecret);
      
      // Attach user data to request object
      req.user = {
        userID: decoded.userID,
        email: decoded.email,
        role: decoded.role,
        clientID: decoded.clientID || null,
        clinicID: decoded.clinicID || null
      };
      
      next();
    } catch (jwtError) {
      // Token is invalid or expired
      if (jwtError.name === 'TokenExpiredError') {
        throw new AuthorizationError('Token has expired');
      } else if (jwtError.name === 'JsonWebTokenError') {
        throw new AuthorizationError('Invalid token');
      } else {
        throw new AuthorizationError('Token verification failed');
      }
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Middleware to require admin role
 * Must be used after authenticateToken middleware
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
function requireAdmin(req, res, next) {
  try {
    if (!req.user) {
      throw new AuthenticationError('Authentication required');
    }
    
    if (req.user.role !== 'admin') {
      throw new AuthorizationError('Admin access required');
    }
    
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Middleware factory to require specific role(s)
 * Must be used after authenticateToken middleware
 * 
 * @param {string|string[]} roles - Required role(s)
 * @returns {Function} Express middleware function
 * 
 * @example
 * // Single role
 * router.get('/staff-only', authenticateToken, requireRole('staff'), handler);
 * 
 * // Multiple roles
 * router.get('/staff-or-admin', authenticateToken, requireRole(['staff', 'admin']), handler);
 */
function requireRole(roles) {
  // Normalize to array
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthenticationError('Authentication required');
      }
      
      if (!allowedRoles.includes(req.user.role)) {
        throw new AuthorizationError(`Access restricted to: ${allowedRoles.join(', ')}`);
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
}

module.exports = {
  authenticateToken,
  requireAdmin,
  requireRole
};
