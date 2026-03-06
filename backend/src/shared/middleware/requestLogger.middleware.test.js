const { requestLogger, sanitizeSensitiveData } = require('./requestLogger.middleware');

// Mock logger
jest.mock('../utils/logger', () => ({
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn()
}));

const logger = require('../utils/logger');

describe('Request Logger Middleware', () => {
  let req, res, next;
  
  beforeEach(() => {
    req = {
      method: 'GET',
      path: '/api/test',
      ip: '127.0.0.1',
      connection: { remoteAddress: '127.0.0.1' },
      get: jest.fn((header) => {
        if (header === 'user-agent') return 'test-agent';
        return null;
      }),
      query: {},
      body: {},
      user: null
    };
    
    res = {
      statusCode: 200,
      end: jest.fn()
    };
    
    next = jest.fn();
    
    jest.clearAllMocks();
  });
  
  describe('requestLogger', () => {
    it('should log successful request with basic info', () => {
      requestLogger(req, res, next);
      
      expect(next).toHaveBeenCalled();
      
      // Simulate response end
      res.end();
      
      expect(logger.info).toHaveBeenCalledWith(
        'Request completed successfully',
        expect.objectContaining({
          method: 'GET',
          path: '/api/test',
          ip: '127.0.0.1',
          statusCode: 200,
          userAgent: 'test-agent'
        })
      );
    });
    
    it('should log request with user ID if authenticated', () => {
      req.user = { userID: 123 };
      
      requestLogger(req, res, next);
      res.end();
      
      expect(logger.info).toHaveBeenCalledWith(
        'Request completed successfully',
        expect.objectContaining({
          userId: 123
        })
      );
    });
    
    it('should log client error (4xx) as warning', () => {
      res.statusCode = 400;
      
      requestLogger(req, res, next);
      res.end();
      
      expect(logger.warn).toHaveBeenCalledWith(
        'Request completed with client error',
        expect.objectContaining({
          statusCode: 400
        })
      );
    });
    
    it('should log server error (5xx) as error', () => {
      res.statusCode = 500;
      
      requestLogger(req, res, next);
      res.end();
      
      expect(logger.error).toHaveBeenCalledWith(
        'Request completed with server error',
        expect.objectContaining({
          statusCode: 500
        })
      );
    });
    
    it('should include query parameters in log', () => {
      req.query = { page: '1', limit: '10' };
      
      requestLogger(req, res, next);
      res.end();
      
      expect(logger.info).toHaveBeenCalledWith(
        'Request completed successfully',
        expect.objectContaining({
          query: { page: '1', limit: '10' }
        })
      );
    });
    
    it('should include sanitized request body for non-GET requests', () => {
      req.method = 'POST';
      req.body = { email: 'test@example.com', password: 'secret123' };
      
      requestLogger(req, res, next);
      res.end();
      
      expect(logger.info).toHaveBeenCalledWith(
        'Request completed successfully',
        expect.objectContaining({
          body: { email: 'test@example.com', password: '[REDACTED]' }
        })
      );
    });
    
    it('should not include body for GET requests', () => {
      req.method = 'GET';
      req.body = { data: 'test' };
      
      requestLogger(req, res, next);
      res.end();
      
      const logCall = logger.info.mock.calls[0][1];
      expect(logCall.body).toBeUndefined();
    });
    
    it('should measure request duration', (done) => {
      requestLogger(req, res, next);
      
      setTimeout(() => {
        res.end();
        
        const logCall = logger.info.mock.calls[0][1];
        expect(logCall.duration).toMatch(/\d+ms/);
        expect(parseInt(logCall.duration)).toBeGreaterThanOrEqual(10);
        done();
      }, 10);
    });
  });
  
  describe('sanitizeSensitiveData', () => {
    it('should redact password fields', () => {
      const data = {
        email: 'test@example.com',
        password: 'secret123',
        name: 'Test User'
      };
      
      const sanitized = sanitizeSensitiveData(data);
      
      expect(sanitized).toEqual({
        email: 'test@example.com',
        password: '[REDACTED]',
        name: 'Test User'
      });
    });
    
    it('should redact token fields', () => {
      const data = {
        userId: 1,
        accessToken: 'abc123',
        refreshToken: 'xyz789'
      };
      
      const sanitized = sanitizeSensitiveData(data);
      
      expect(sanitized).toEqual({
        userId: 1,
        accessToken: '[REDACTED]',
        refreshToken: '[REDACTED]'
      });
    });
    
    it('should handle nested objects', () => {
      const data = {
        user: {
          email: 'test@example.com',
          password: 'secret123'
        },
        settings: {
          apiKey: 'key123'
        }
      };
      
      const sanitized = sanitizeSensitiveData(data);
      
      expect(sanitized).toEqual({
        user: {
          email: 'test@example.com',
          password: '[REDACTED]'
        },
        settings: {
          apiKey: '[REDACTED]'
        }
      });
    });
    
    it('should handle arrays', () => {
      const data = {
        users: [
          { email: 'user1@example.com', password: 'pass1' },
          { email: 'user2@example.com', password: 'pass2' }
        ]
      };
      
      const sanitized = sanitizeSensitiveData(data);
      
      expect(sanitized.users[0].password).toBe('[REDACTED]');
      expect(sanitized.users[1].password).toBe('[REDACTED]');
    });
    
    it('should handle null and undefined values', () => {
      expect(sanitizeSensitiveData(null)).toBeNull();
      expect(sanitizeSensitiveData(undefined)).toBeUndefined();
    });
    
    it('should handle primitive values', () => {
      expect(sanitizeSensitiveData('string')).toBe('string');
      expect(sanitizeSensitiveData(123)).toBe(123);
      expect(sanitizeSensitiveData(true)).toBe(true);
    });
  });
});
