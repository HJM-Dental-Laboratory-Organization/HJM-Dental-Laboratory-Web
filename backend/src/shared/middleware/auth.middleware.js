const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { AuthenticationError, AuthorizationError } = require('../utils/errors');
const logger = require('../utils/logger');
const { getPool } = require('../database/connection');

const userStatusCache = new Map();
const USER_STATUS_TTL_MS = 30 * 1000;

async function resolveActiveUserState(userID, fallbackRole) {
  if (process.env.NODE_ENV === 'test' || !userID) {
    return { active: true, role: fallbackRole };
  }
  const now = Date.now();
  const cached = userStatusCache.get(userID);
  if (cached && cached.expiresAt > now) {
    return cached.state;
  }
  try {
    const pool = getPool();
    const [[row]] = await pool.query(
      'SELECT status, role FROM user WHERE userID = ? LIMIT 1',
      [Number(userID)]
    );
    const state = row
      ? { active: row.status === 'active', role: row.role || fallbackRole }
      : { active: false, role: fallbackRole };
    userStatusCache.set(userID, { state, expiresAt: now + USER_STATUS_TTL_MS });
    return state;
  } catch {
    return { active: true, role: fallbackRole };
  }
}
const {
  ROLES,
  LAB_READ_ROLES,
  CASE_WRITE_ROLES,
  normalizeRole,
} = require('../constants/roles');

const streamTickets = new Map();
const STREAM_TICKET_TTL_MS = 30 * 1000;

function issueStreamTicket(user) {
  const now = Date.now();
  for (const [k, v] of streamTickets.entries()) {
    if (v.expiresAt <= now) streamTickets.delete(k);
  }
  const ticket = crypto.randomBytes(24).toString('hex');
  streamTickets.set(ticket, {
    user,
    expiresAt: now + STREAM_TICKET_TTL_MS,
  });
  return ticket;
}

function authenticateStreamTicket(req, res, next) {
  try {
    const ticket =
      typeof req.query?.ticket === 'string' ? req.query.ticket.trim() : '';
    if (!ticket) {
      throw new AuthenticationError('Stream ticket required');
    }
    const entry = streamTickets.get(ticket);
    streamTickets.delete(ticket);
    if (!entry || entry.expiresAt <= Date.now()) {
      throw new AuthorizationError('Invalid or expired stream ticket');
    }
    req.user = entry.user;
    next();
  } catch (error) {
    next(error);
  }
}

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
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AuthenticationError('Authentication token required');
    }
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new AuthenticationError('Invalid authorization header format. Use: Bearer <token>');
    }
    const token = parts[1];
    
    // Verify token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      logger.error('JWT_SECRET environment variable not set');
      throw new Error('Server configuration error');
    }
    
    try {
      const decoded = jwt.verify(token, jwtSecret);
      const state = await resolveActiveUserState(decoded.userID, decoded.role);
      if (!state.active) {
        throw new AuthorizationError('Account is suspended or inactive');
      }

      // Attach user data to request object
      req.user = {
        userID: decoded.userID,
        email: decoded.email,
        role: state.role,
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
      
      if (!allowedRoles.includes(normalizeRole(req.user.role))) {
        throw new AuthorizationError(`Access restricted to: ${allowedRoles.join(', ')}`);
      }
      
      next();
    } catch (error) {
      next(error);
    }
  };
}

const requireSysAdmin = requireRole(ROLES.SYSADMIN);
const requireLabRead = requireRole(LAB_READ_ROLES);
const requireCaseWrite = requireRole(CASE_WRITE_ROLES);

module.exports = {
  authenticateToken,
  authenticateStreamTicket,
  issueStreamTicket,
  requireAdmin,
  requireSysAdmin,
  requireLabRead,
  requireCaseWrite,
  requireRole,
};
