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
  isBaseError,
  isValidationError,
  isAPIError,
  isAuthenticationError,
  isAuthorizationError,
  isNetworkError,
  isTimeoutError,
  isRateLimitError,
  isNotFoundError,
  isServerError,
} from './errors';

describe('Error Classes', () => {
  describe('BaseError', () => {
    it('should create BaseError with all properties', () => {
      const error = new BaseError('TEST_ERROR', 'Test message', 400, { field: 'value' });

      expect(error.code).toBe('TEST_ERROR');
      expect(error.message).toBe('Test message');
      expect(error.statusCode).toBe(400);
      expect(error.details).toEqual({ field: 'value' });
      expect(error.name).toBe('BaseError');
      expect(error instanceof Error).toBe(true);
    });

    it('should create BaseError without optional properties', () => {
      const error = new BaseError('TEST_ERROR', 'Test message');

      expect(error.code).toBe('TEST_ERROR');
      expect(error.message).toBe('Test message');
      expect(error.statusCode).toBeUndefined();
      expect(error.details).toBeUndefined();
    });

    it('should have proper prototype chain', () => {
      const error = new BaseError('TEST_ERROR', 'Test message');
      expect(error instanceof BaseError).toBe(true);
      expect(error instanceof Error).toBe(true);
    });
  });

  describe('ValidationError', () => {
    it('should create ValidationError with default code and status', () => {
      const error = new ValidationError('Validation failed', { email: 'Invalid email' });

      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.message).toBe('Validation failed');
      expect(error.statusCode).toBe(400);
      expect(error.details).toEqual({ email: 'Invalid email' });
      expect(error instanceof ValidationError).toBe(true);
      expect(error instanceof BaseError).toBe(true);
    });

    it('should create ValidationError without details', () => {
      const error = new ValidationError('Validation failed');

      expect(error.code).toBe('VALIDATION_ERROR');
      expect(error.statusCode).toBe(400);
      expect(error.details).toBeUndefined();
    });
  });

  describe('APIError', () => {
    it('should create APIError with all properties', () => {
      const error = new APIError('API call failed', 500, { endpoint: '/api/users' });

      expect(error.code).toBe('API_ERROR');
      expect(error.message).toBe('API call failed');
      expect(error.statusCode).toBe(500);
      expect(error.details).toEqual({ endpoint: '/api/users' });
      expect(error instanceof APIError).toBe(true);
    });

    it('should create APIError without optional properties', () => {
      const error = new APIError('API call failed');

      expect(error.code).toBe('API_ERROR');
      expect(error.statusCode).toBeUndefined();
      expect(error.details).toBeUndefined();
    });
  });

  describe('AuthenticationError', () => {
    it('should create AuthenticationError with default message', () => {
      const error = new AuthenticationError();

      expect(error.code).toBe('AUTHENTICATION_ERROR');
      expect(error.message).toBe('Authentication failed');
      expect(error.statusCode).toBe(401);
      expect(error instanceof AuthenticationError).toBe(true);
    });

    it('should create AuthenticationError with custom message', () => {
      const error = new AuthenticationError('Invalid credentials');

      expect(error.message).toBe('Invalid credentials');
      expect(error.statusCode).toBe(401);
    });

    it('should create AuthenticationError with details', () => {
      const error = new AuthenticationError('Invalid credentials', { attempt: 3 });

      expect(error.details).toEqual({ attempt: 3 });
    });
  });

  describe('AuthorizationError', () => {
    it('should create AuthorizationError with default message', () => {
      const error = new AuthorizationError();

      expect(error.code).toBe('AUTHORIZATION_ERROR');
      expect(error.message).toBe("You don't have permission to perform this action");
      expect(error.statusCode).toBe(403);
      expect(error instanceof AuthorizationError).toBe(true);
    });

    it('should create AuthorizationError with custom message', () => {
      const error = new AuthorizationError('Admin access required');

      expect(error.message).toBe('Admin access required');
      expect(error.statusCode).toBe(403);
    });
  });

  describe('NetworkError', () => {
    it('should create NetworkError with default message', () => {
      const error = new NetworkError();

      expect(error.code).toBe('NETWORK_ERROR');
      expect(error.message).toBe('Connection failed, please check your internet connection');
      expect(error.statusCode).toBeUndefined();
      expect(error instanceof NetworkError).toBe(true);
    });

    it('should create NetworkError with custom message', () => {
      const error = new NetworkError('Connection timeout');

      expect(error.message).toBe('Connection timeout');
    });
  });

  describe('TimeoutError', () => {
    it('should create TimeoutError with default message', () => {
      const error = new TimeoutError();

      expect(error.code).toBe('TIMEOUT_ERROR');
      expect(error.message).toBe('Request timed out, please try again');
      expect(error.statusCode).toBe(408);
      expect(error instanceof TimeoutError).toBe(true);
    });

    it('should create TimeoutError with custom message', () => {
      const error = new TimeoutError('Request took too long');

      expect(error.message).toBe('Request took too long');
      expect(error.statusCode).toBe(408);
    });
  });

  describe('RateLimitError', () => {
    it('should create RateLimitError with default message', () => {
      const error = new RateLimitError();

      expect(error.code).toBe('RATE_LIMIT_ERROR');
      expect(error.message).toBe('Too many requests, please wait before trying again');
      expect(error.statusCode).toBe(429);
      expect(error instanceof RateLimitError).toBe(true);
    });

    it('should create RateLimitError with custom message', () => {
      const error = new RateLimitError('Rate limit exceeded');

      expect(error.message).toBe('Rate limit exceeded');
      expect(error.statusCode).toBe(429);
    });
  });

  describe('NotFoundError', () => {
    it('should create NotFoundError with default message', () => {
      const error = new NotFoundError();

      expect(error.code).toBe('NOT_FOUND_ERROR');
      expect(error.message).toBe('Resource not found');
      expect(error.statusCode).toBe(404);
      expect(error instanceof NotFoundError).toBe(true);
    });

    it('should create NotFoundError with custom message', () => {
      const error = new NotFoundError('User not found');

      expect(error.message).toBe('User not found');
      expect(error.statusCode).toBe(404);
    });
  });

  describe('ServerError', () => {
    it('should create ServerError with default message', () => {
      const error = new ServerError();

      expect(error.code).toBe('SERVER_ERROR');
      expect(error.message).toBe('Server error, please try again later');
      expect(error.statusCode).toBe(500);
      expect(error instanceof ServerError).toBe(true);
    });

    it('should create ServerError with custom message', () => {
      const error = new ServerError('Database connection failed');

      expect(error.message).toBe('Database connection failed');
      expect(error.statusCode).toBe(500);
    });
  });

  describe('Type Guards', () => {
    describe('isBaseError', () => {
      it('should return true for BaseError instances', () => {
        const error = new BaseError('TEST', 'Test');
        expect(isBaseError(error)).toBe(true);
      });

      it('should return true for subclass instances', () => {
        const error = new ValidationError('Test');
        expect(isBaseError(error)).toBe(true);
      });

      it('should return false for non-BaseError instances', () => {
        expect(isBaseError(new Error('Test'))).toBe(false);
        expect(isBaseError('error')).toBe(false);
        expect(isBaseError(null)).toBe(false);
      });
    });

    describe('isValidationError', () => {
      it('should return true for ValidationError instances', () => {
        const error = new ValidationError('Test');
        expect(isValidationError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isValidationError(new APIError('Test'))).toBe(false);
        expect(isValidationError(new AuthenticationError())).toBe(false);
        expect(isValidationError(new Error('Test'))).toBe(false);
      });
    });

    describe('isAPIError', () => {
      it('should return true for APIError instances', () => {
        const error = new APIError('Test');
        expect(isAPIError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isAPIError(new ValidationError('Test'))).toBe(false);
        expect(isAPIError(new AuthenticationError())).toBe(false);
      });
    });

    describe('isAuthenticationError', () => {
      it('should return true for AuthenticationError instances', () => {
        const error = new AuthenticationError();
        expect(isAuthenticationError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isAuthenticationError(new ValidationError('Test'))).toBe(false);
        expect(isAuthenticationError(new AuthorizationError())).toBe(false);
      });
    });

    describe('isAuthorizationError', () => {
      it('should return true for AuthorizationError instances', () => {
        const error = new AuthorizationError();
        expect(isAuthorizationError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isAuthorizationError(new AuthenticationError())).toBe(false);
        expect(isAuthorizationError(new ValidationError('Test'))).toBe(false);
      });
    });

    describe('isNetworkError', () => {
      it('should return true for NetworkError instances', () => {
        const error = new NetworkError();
        expect(isNetworkError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isNetworkError(new TimeoutError())).toBe(false);
        expect(isNetworkError(new ValidationError('Test'))).toBe(false);
      });
    });

    describe('isTimeoutError', () => {
      it('should return true for TimeoutError instances', () => {
        const error = new TimeoutError();
        expect(isTimeoutError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isTimeoutError(new NetworkError())).toBe(false);
        expect(isTimeoutError(new RateLimitError())).toBe(false);
      });
    });

    describe('isRateLimitError', () => {
      it('should return true for RateLimitError instances', () => {
        const error = new RateLimitError();
        expect(isRateLimitError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isRateLimitError(new TimeoutError())).toBe(false);
        expect(isRateLimitError(new NotFoundError())).toBe(false);
      });
    });

    describe('isNotFoundError', () => {
      it('should return true for NotFoundError instances', () => {
        const error = new NotFoundError();
        expect(isNotFoundError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isNotFoundError(new RateLimitError())).toBe(false);
        expect(isNotFoundError(new ServerError())).toBe(false);
      });
    });

    describe('isServerError', () => {
      it('should return true for ServerError instances', () => {
        const error = new ServerError();
        expect(isServerError(error)).toBe(true);
      });

      it('should return false for other error types', () => {
        expect(isServerError(new NotFoundError())).toBe(false);
        expect(isServerError(new ValidationError('Test'))).toBe(false);
      });
    });
  });

  describe('Error Inheritance', () => {
    it('should maintain proper error stack traces', () => {
      const error = new ValidationError('Test error');
      expect(error.stack).toBeDefined();
      expect(error.stack).toContain('ValidationError');
    });

    it('should be catchable as Error', () => {
      const error = new ValidationError('Test');
      expect(error instanceof Error).toBe(true);
    });

    it('should have proper error names', () => {
      expect(new BaseError('TEST', 'Test').name).toBe('BaseError');
      expect(new ValidationError('Test').name).toBe('ValidationError');
      expect(new APIError('Test').name).toBe('APIError');
      expect(new AuthenticationError().name).toBe('AuthenticationError');
      expect(new AuthorizationError().name).toBe('AuthorizationError');
      expect(new NetworkError().name).toBe('NetworkError');
      expect(new TimeoutError().name).toBe('TimeoutError');
      expect(new RateLimitError().name).toBe('RateLimitError');
      expect(new NotFoundError().name).toBe('NotFoundError');
      expect(new ServerError().name).toBe('ServerError');
    });
  });

  describe('Error Details', () => {
    it('should preserve complex details objects', () => {
      const details = {
        field: 'email',
        value: 'invalid@',
        rules: ['required', 'email'],
        nested: { key: 'value' },
      };
      const error = new ValidationError('Validation failed', details);

      expect(error.details).toEqual(details);
    });

    it('should handle null and undefined details', () => {
      const error1 = new ValidationError('Test', null as any);
      const error2 = new ValidationError('Test', undefined);

      expect(error1.details).toBeNull();
      expect(error2.details).toBeUndefined();
    });
  });
});
