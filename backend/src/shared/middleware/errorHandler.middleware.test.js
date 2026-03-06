const { errorHandler, notFoundHandler, asyncHandler } = require('./errorHandler.middleware');
const { 
  AppError, 
  ValidationError, 
  AuthenticationError, 
  NotFoundError 
} = require('../utils/errors');

// Mock logger
jest.mock('../utils/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn()
}));

const logger = require('../utils/logger');

describe('Error Handler Middleware', () => {
  let req, res, next;
  
  beforeEach(() => {
    req = {
      method: 'GET',
      path: '/test',
      ip: '127.0.0.1',
      get: jest.fn(() => 'test-agent'),
      user: null
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis()
    };
    next = jest.fn();
    
    // Clear mocks
    jest.clearAllMocks();
  });
  
  describe('errorHandler', () => {
    it('should handle ValidationError with 400 status', () => {
      const error = new ValidationError('Invalid input', { field: 'email' });
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'ValidationError',
          message: 'Invalid input',
          details: { field: 'email' }
        }
      });
      expect(logger.warn).toHaveBeenCalled();
    });
    
    it('should handle AuthenticationError with 401 status', () => {
      const error = new AuthenticationError('Invalid credentials');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'AuthenticationError',
          message: 'Invalid credentials'
        }
      });
    });
    
    it('should handle NotFoundError with 404 status', () => {
      const error = new NotFoundError('User');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'NotFoundError',
          message: 'User not found'
        }
      });
    });
    
    it('should handle generic Error with 500 status', () => {
      const error = new Error('Something went wrong');
      
      errorHandler(error, req, res, next);
      
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred'
        }
      });
      expect(logger.error).toHaveBeenCalled();
    });
    
    it('should log error with user context if authenticated', () => {
      req.user = { userID: 123 };
      const error = new ValidationError('Invalid input');
      
      errorHandler(error, req, res, next);
      
      expect(logger.warn).toHaveBeenCalledWith(
        'Client error occurred',
        expect.objectContaining({
          userId: 123
        })
      );
    });
    
    it('should protect internal error details in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      
      const error = new Error('Internal database error');
      
      errorHandler(error, req, res, next);
      
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'An unexpected error occurred'
        }
      });
      
      process.env.NODE_ENV = originalEnv;
    });
    
    it('should include Retry-After header for rate limit errors', () => {
      const error = new AppError('Too many requests', 429);
      error.retryAfter = 60;
      
      errorHandler(error, req, res, next);
      
      expect(res.set).toHaveBeenCalledWith('Retry-After', 60);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: expect.objectContaining({
            retryAfter: 60
          })
        })
      );
    });
  });
  
  describe('notFoundHandler', () => {
    it('should create 404 error for unmatched routes', () => {
      req.method = 'GET';
      req.path = '/api/nonexistent';
      
      notFoundHandler(req, res, next);
      
      expect(next).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'Route not found: GET /api/nonexistent',
          statusCode: 404,
          name: 'NOT_FOUND'
        })
      );
    });
  });
  
  describe('asyncHandler', () => {
    it('should handle successful async function', async () => {
      const asyncFn = jest.fn().mockResolvedValue('success');
      const wrappedFn = asyncHandler(asyncFn);
      
      await wrappedFn(req, res, next);
      
      expect(asyncFn).toHaveBeenCalledWith(req, res, next);
      expect(next).not.toHaveBeenCalled();
    });
    
    it('should catch and pass errors to next', async () => {
      const error = new Error('Async error');
      const asyncFn = jest.fn().mockRejectedValue(error);
      const wrappedFn = asyncHandler(asyncFn);
      
      await wrappedFn(req, res, next);
      
      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
