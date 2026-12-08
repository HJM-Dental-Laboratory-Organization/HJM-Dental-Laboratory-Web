const jwt = require('jsonwebtoken');
const { authenticateToken, requireAdmin, requireRole } = require('./auth.middleware');
const { AuthenticationError, AuthorizationError } = require('../utils/errors');

// Mock logger to avoid console output during tests
jest.mock('../utils/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn()
}));

describe('Authentication Middleware', () => {
  let req, res, next;
  const JWT_SECRET = 'test-secret';
  
  beforeAll(() => {
    process.env.JWT_SECRET = JWT_SECRET;
  });
  
  beforeEach(() => {
    req = {
      headers: {},
      user: null
    };
    res = {};
    next = jest.fn();
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe('authenticateToken', () => {
    it('should authenticate valid token and attach user to request', async () => {
      const payload = { userID: 1, email: 'test@example.com', role: 'staff' };
      const token = jwt.sign(payload, JWT_SECRET);
      
      req.headers.authorization = `Bearer ${token}`;
      
      await authenticateToken(req, res, next);
      
      expect(req.user).toEqual({
        ...payload,
        clientID: null,
        clinicID: null,
      });
      expect(next).toHaveBeenCalledWith();
    });
    
    it('should reject request with missing authorization header', async () => {
      await authenticateToken(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
      expect(next.mock.calls[0][0].message).toContain('Authentication token required');
    });
    
    it('should reject request with invalid authorization header format', async () => {
      req.headers.authorization = 'InvalidFormat token123';
      
      await authenticateToken(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
      expect(next.mock.calls[0][0].message).toContain('Invalid authorization header format');
    });
    
    it('should reject request with expired token', async () => {
      const payload = { userID: 1, email: 'test@example.com', role: 'staff' };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '0s' });
      
      req.headers.authorization = `Bearer ${token}`;
      
      // Wait a bit to ensure token is expired
      await new Promise(resolve => setTimeout(resolve, 100));
      
      await authenticateToken(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthorizationError));
      expect(next.mock.calls[0][0].message).toContain('expired');
    });
    
    it('should reject request with invalid token', async () => {
      req.headers.authorization = 'Bearer invalid.token.here';
      
      await authenticateToken(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthorizationError));
      expect(next.mock.calls[0][0].message).toContain('Invalid token');
    });
    
    it('should reject request with token signed with wrong secret', async () => {
      const payload = { userID: 1, email: 'test@example.com', role: 'staff' };
      const token = jwt.sign(payload, 'wrong-secret');
      
      req.headers.authorization = `Bearer ${token}`;
      
      await authenticateToken(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthorizationError));
    });
  });
  
  describe('requireAdmin', () => {
    it('should allow request from admin user', () => {
      req.user = { userID: 1, email: 'admin@example.com', role: 'admin' };
      
      requireAdmin(req, res, next);
      
      expect(next).toHaveBeenCalledWith();
    });
    
    it('should reject request from non-admin user', () => {
      req.user = { userID: 2, email: 'staff@example.com', role: 'staff' };
      
      requireAdmin(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthorizationError));
      expect(next.mock.calls[0][0].message).toContain('Admin access required');
    });
    
    it('should reject request without authenticated user', () => {
      requireAdmin(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
      expect(next.mock.calls[0][0].message).toContain('Authentication required');
    });
  });
  
  describe('requireRole', () => {
    it('should allow request from user with required role (single role)', () => {
      req.user = { userID: 1, email: 'staff@example.com', role: 'staff' };
      
      const middleware = requireRole('staff');
      middleware(req, res, next);
      
      expect(next).toHaveBeenCalledWith();
    });
    
    it('should allow request from user with one of required roles (multiple roles)', () => {
      req.user = { userID: 1, email: 'staff@example.com', role: 'staff' };
      
      const middleware = requireRole(['staff', 'admin']);
      middleware(req, res, next);
      
      expect(next).toHaveBeenCalledWith();
    });
    
    it('should reject request from user without required role', () => {
      req.user = { userID: 1, email: 'tech@example.com', role: 'technician' };
      
      const middleware = requireRole('admin');
      middleware(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthorizationError));
      expect(next.mock.calls[0][0].message).toContain('Access restricted');
    });
    
    it('should reject request without authenticated user', () => {
      const middleware = requireRole('staff');
      middleware(req, res, next);
      
      expect(next).toHaveBeenCalledWith(expect.any(AuthenticationError));
      expect(next.mock.calls[0][0].message).toContain('Authentication required');
    });
  });
});
