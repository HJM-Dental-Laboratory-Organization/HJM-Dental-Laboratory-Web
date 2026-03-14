import { AxiosError } from 'axios';
import { errorHandler, ErrorResponse } from './errorHandler';
import {
  BaseError,
  ValidationError,
  APIError,
  AuthenticationError,
  AuthorizationError,
  NetworkError,
  TimeoutError,
  RateLimitError,
  NotFoundError,
  ServerError,
} from '../utils/errors';
import { logger } from './logger';

// Mock logger
jest.mock('./logger', () => ({
  logger: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
  },
}));

describe('Error Handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handle', () => {
    it('should handle BaseError instances', () => {
      const error = new ValidationError('Test validation error', { email: 'Invalid' });
      const result = errorHandler.handle(error);

      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.message).toBe('Test validation error');
      expect(result.statusCode).toBe(400);
      expect(result.details).toEqual({ email: 'Invalid' });
      expect(result.severity).toBe('low');
    });

    it('should handle AxiosError with 400 status', () => {
      const error = new AxiosError('Bad Request');
      error.response = {
        status: 400,
        data: { message: 'Validation failed', errors: { email: 'Invalid' } },
      } as any;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.statusCode).toBe(400);
    });

    it('should handle AxiosError with 401 status', () => {
      const error = new AxiosError('Unauthorized');
      error.response = {
        status: 401,
        data: { message: 'Token expired' },
      } as any;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('AUTHENTICATION_ERROR');
      expect(result.statusCode).toBe(401);
    });

    it('should handle AxiosError with 403 status', () => {
      const error = new AxiosError('Forbidden');
      error.response = {
        status: 403,
        data: { message: 'Access denied' },
      } as any;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('AUTHORIZATION_ERROR');
      expect(result.statusCode).toBe(403);
    });

    it('should handle AxiosError with 404 status', () => {
      const error = new AxiosError('Not Found');
      error.response = {
        status: 404,
        data: { message: 'Resource not found' },
      } as any;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('NOT_FOUND_ERROR');
      expect(result.statusCode).toBe(404);
    });

    it('should handle AxiosError with 408 status', () => {
      const error = new AxiosError('Request Timeout');
      error.response = {
        status: 408,
        data: { message: 'Request timed out' },
      } as any;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('TIMEOUT_ERROR');
      expect(result.statusCode).toBe(408);
    });

    it('should handle AxiosError with 429 status', () => {
      const error = new AxiosError('Too Many Requests');
      error.response = {
        status: 429,
        data: { message: 'Rate limited' },
      } as any;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('RATE_LIMIT_ERROR');
      expect(result.statusCode).toBe(429);
    });

    it('should handle AxiosError with 500 status', () => {
      const error = new AxiosError('Internal Server Error');
      error.response = {
        status: 500,
        data: { message: 'Server error' },
      } as any;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('SERVER_ERROR');
      expect(result.statusCode).toBe(500);
    });

    it('should handle AxiosError with network error', () => {
      const error = new AxiosError('Network Error');
      error.response = undefined;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('NETWORK_ERROR');
      expect(result.statusCode).toBeUndefined();
    });

    it('should handle standard Error instances', () => {
      const error = new Error('Standard error');
      const result = errorHandler.handle(error);

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.message).toBe('Standard error');
      expect(result.severity).toBe('high');
    });

    it('should handle unknown error types', () => {
      const result = errorHandler.handle('string error');

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.message).toBe('string error');
      expect(result.severity).toBe('high');
    });

    it('should include timestamp in response', () => {
      const error = new ValidationError('Test');
      const result = errorHandler.handle(error);

      expect(result.timestamp).toBeDefined();
      expect(new Date(result.timestamp).getTime()).toBeGreaterThan(0);
    });
  });

  describe('getUserMessage', () => {
    it('should return user message from ErrorResponse', () => {
      const errorResponse: ErrorResponse = {
        code: 'TEST',
        message: 'Technical message',
        userMessage: 'User-friendly message',
        severity: 'high',
        timestamp: new Date().toISOString(),
      };

      const message = errorHandler.getUserMessage(errorResponse);
      expect(message).toBe('User-friendly message');
    });

    it('should return appropriate message for ValidationError', () => {
      const error = new ValidationError('Test');
      const message = errorHandler.getUserMessage(error);

      expect(message).toBe('Please check your input and try again.');
    });

    it('should return appropriate message for AuthenticationError', () => {
      const error = new AuthenticationError();
      const message = errorHandler.getUserMessage(error);

      expect(message).toBe('Your session has expired. Please log in again.');
    });

    it('should return appropriate message for AuthorizationError', () => {
      const error = new AuthorizationError();
      const message = errorHandler.getUserMessage(error);

      expect(message).toBe("You don't have permission to perform this action.");
    });

    it('should return appropriate message for NetworkError', () => {
      const error = new NetworkError();
      const message = errorHandler.getUserMessage(error);

      expect(message).toBe('Connection failed. Please check your internet connection.');
    });

    it('should return appropriate message for TimeoutError', () => {
      const error = new TimeoutError();
      const message = errorHandler.getUserMessage(error);

      expect(message).toBe('The request took too long. Please try again.');
    });

    it('should return appropriate message for RateLimitError', () => {
      const error = new RateLimitError();
      const message = errorHandler.getUserMessage(error);

      expect(message).toBe('Too many requests. Please wait a moment and try again.');
    });

    it('should return appropriate message for NotFoundError', () => {
      const error = new NotFoundError();
      const message = errorHandler.getUserMessage(error);

      expect(message).toBe('The resource you are looking for was not found.');
    });

    it('should return appropriate message for ServerError', () => {
      const error = new ServerError();
      const message = errorHandler.getUserMessage(error);

      expect(message).toBe('Server error. Please try again later.');
    });
  });

  describe('determineSeverity', () => {
    it('should return low severity for ValidationError', () => {
      const error = new ValidationError('Test');
      expect(errorHandler.determineSeverity(error)).toBe('low');
    });

    it('should return high severity for AuthenticationError', () => {
      const error = new AuthenticationError();
      expect(errorHandler.determineSeverity(error)).toBe('high');
    });

    it('should return medium severity for AuthorizationError', () => {
      const error = new AuthorizationError();
      expect(errorHandler.determineSeverity(error)).toBe('medium');
    });

    it('should return high severity for NetworkError', () => {
      const error = new NetworkError();
      expect(errorHandler.determineSeverity(error)).toBe('high');
    });

    it('should return medium severity for TimeoutError', () => {
      const error = new TimeoutError();
      expect(errorHandler.determineSeverity(error)).toBe('medium');
    });

    it('should return medium severity for RateLimitError', () => {
      const error = new RateLimitError();
      expect(errorHandler.determineSeverity(error)).toBe('medium');
    });

    it('should return low severity for NotFoundError', () => {
      const error = new NotFoundError();
      expect(errorHandler.determineSeverity(error)).toBe('low');
    });

    it('should return critical severity for ServerError', () => {
      const error = new ServerError();
      expect(errorHandler.determineSeverity(error)).toBe('critical');
    });

    it('should return high severity for unknown BaseError', () => {
      const error = new BaseError('UNKNOWN', 'Unknown error');
      expect(errorHandler.determineSeverity(error)).toBe('high');
    });
  });

  describe('logError', () => {
    it('should log error with context', () => {
      const error = new ValidationError('Test error');
      const context = { userId: 123, action: 'create' };

      errorHandler.logError(error, context);

      expect(logger.error).toHaveBeenCalled();
    });

    it('should log error without context', () => {
      const error = new ValidationError('Test error');

      errorHandler.logError(error);

      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('isRetryable', () => {
    it('should return true for network errors', () => {
      const error = new NetworkError();
      expect(errorHandler.isRetryable(error)).toBe(true);
    });

    it('should return true for timeout errors', () => {
      const error = new TimeoutError();
      expect(errorHandler.isRetryable(error)).toBe(true);
    });

    it('should return true for rate limit errors', () => {
      const error = new RateLimitError();
      expect(errorHandler.isRetryable(error)).toBe(true);
    });

    it('should return true for server errors', () => {
      const error = new ServerError();
      expect(errorHandler.isRetryable(error)).toBe(true);
    });

    it('should return false for validation errors', () => {
      const error = new ValidationError('Test');
      expect(errorHandler.isRetryable(error)).toBe(false);
    });

    it('should return false for authentication errors', () => {
      const error = new AuthenticationError();
      expect(errorHandler.isRetryable(error)).toBe(false);
    });

    it('should return false for authorization errors', () => {
      const error = new AuthorizationError();
      expect(errorHandler.isRetryable(error)).toBe(false);
    });

    it('should return false for not found errors', () => {
      const error = new NotFoundError();
      expect(errorHandler.isRetryable(error)).toBe(false);
    });

    it('should return true for AxiosError with 408 status', () => {
      const error = new AxiosError('Timeout');
      error.response = { status: 408 } as any;
      expect(errorHandler.isRetryable(error)).toBe(true);
    });

    it('should return true for AxiosError with 429 status', () => {
      const error = new AxiosError('Rate Limited');
      error.response = { status: 429 } as any;
      expect(errorHandler.isRetryable(error)).toBe(true);
    });

    it('should return true for AxiosError with 500 status', () => {
      const error = new AxiosError('Server Error');
      error.response = { status: 500 } as any;
      expect(errorHandler.isRetryable(error)).toBe(true);
    });

    it('should return false for AxiosError with 400 status', () => {
      const error = new AxiosError('Bad Request');
      error.response = { status: 400 } as any;
      expect(errorHandler.isRetryable(error)).toBe(false);
    });

    it('should return true for AxiosError with no response', () => {
      const error = new AxiosError('Network Error');
      error.response = undefined;
      expect(errorHandler.isRetryable(error)).toBe(true);
    });
  });

  describe('getRetryDelay', () => {
    it('should return exponential backoff delay', () => {
      const delay0 = errorHandler.getRetryDelay(0, 1000);
      const delay1 = errorHandler.getRetryDelay(1, 1000);
      const delay2 = errorHandler.getRetryDelay(2, 1000);

      expect(delay0).toBeGreaterThanOrEqual(1000);
      expect(delay0).toBeLessThan(1100);
      expect(delay1).toBeGreaterThanOrEqual(2000);
      expect(delay1).toBeLessThan(2200);
      expect(delay2).toBeGreaterThanOrEqual(4000);
      expect(delay2).toBeLessThan(4400);
    });

    it('should use custom base delay', () => {
      const delay = errorHandler.getRetryDelay(0, 500);
      expect(delay).toBeGreaterThanOrEqual(500);
      expect(delay).toBeLessThan(550);
    });

    it('should increase delay exponentially', () => {
      const delay0 = errorHandler.getRetryDelay(0, 1000);
      const delay1 = errorHandler.getRetryDelay(1, 1000);

      expect(delay1).toBeGreaterThan(delay0);
    });

    it('should add jitter to prevent thundering herd', () => {
      const delays = [];
      for (let i = 0; i < 10; i++) {
        delays.push(errorHandler.getRetryDelay(1, 1000));
      }

      // Check that delays are not all identical (jitter is working)
      const uniqueDelays = new Set(delays);
      expect(uniqueDelays.size).toBeGreaterThan(1);
    });
  });

  describe('Error Response Structure', () => {
    it('should have all required fields in ErrorResponse', () => {
      const error = new ValidationError('Test');
      const result = errorHandler.handle(error);

      expect(result).toHaveProperty('code');
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('userMessage');
      expect(result).toHaveProperty('severity');
      expect(result).toHaveProperty('timestamp');
    });

    it('should include optional fields when available', () => {
      const error = new ValidationError('Test', { email: 'Invalid' });
      const result = errorHandler.handle(error);

      expect(result.statusCode).toBe(400);
      expect(result.details).toEqual({ email: 'Invalid' });
    });

    it('should not include optional fields when not available', () => {
      const error = new NetworkError();
      const result = errorHandler.handle(error);

      expect(result.statusCode).toBeUndefined();
      expect(result.details).toBeUndefined();
    });
  });

  describe('Error Handling Edge Cases', () => {
    it('should handle null error', () => {
      const result = errorHandler.handle(null);

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.severity).toBe('high');
    });

    it('should handle undefined error', () => {
      const result = errorHandler.handle(undefined);

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.severity).toBe('high');
    });

    it('should handle empty string error', () => {
      const result = errorHandler.handle('');

      expect(result.code).toBe('UNKNOWN_ERROR');
      // Empty string is converted to "Unknown error" by the handler
      expect(result.message).toBeDefined();
    });

    it('should handle object error', () => {
      const result = errorHandler.handle({ custom: 'error' });

      expect(result.code).toBe('UNKNOWN_ERROR');
      expect(result.severity).toBe('high');
    });

    it('should handle AxiosError with no data', () => {
      const error = new AxiosError('Bad Request');
      error.response = {
        status: 400,
        data: undefined,
      } as any;

      const result = errorHandler.handle(error);

      expect(result.code).toBe('VALIDATION_ERROR');
      expect(result.statusCode).toBe(400);
    });
  });
});
