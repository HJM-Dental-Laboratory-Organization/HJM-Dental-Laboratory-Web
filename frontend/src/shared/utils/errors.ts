/**
 * Base error class for all custom errors
 */
export class BaseError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, BaseError.prototype);
  }
}

/**
 * Validation error for form and input validation failures
 */
export class ValidationError extends BaseError {
  constructor(message: string, details?: Record<string, string>) {
    super('VALIDATION_ERROR', message, 400, details);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * API error for general API failures
 */
export class APIError extends BaseError {
  constructor(message: string, statusCode?: number, details?: any) {
    super('API_ERROR', message, statusCode, details);
    Object.setPrototypeOf(this, APIError.prototype);
  }
}

/**
 * Authentication error for login and token failures
 */
export class AuthenticationError extends BaseError {
  constructor(message: string = 'Authentication failed', details?: any) {
    super('AUTHENTICATION_ERROR', message, 401, details);
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Authorization error for permission failures
 */
export class AuthorizationError extends BaseError {
  constructor(message: string = "You don't have permission to perform this action", details?: any) {
    super('AUTHORIZATION_ERROR', message, 403, details);
    Object.setPrototypeOf(this, AuthorizationError.prototype);
  }
}

/**
 * Network error for connection failures
 */
export class NetworkError extends BaseError {
  constructor(message: string = 'Connection failed, please check your internet connection', details?: any) {
    super('NETWORK_ERROR', message, undefined, details);
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

/**
 * Timeout error for request timeouts
 */
export class TimeoutError extends BaseError {
  constructor(message: string = 'Request timed out, please try again', details?: any) {
    super('TIMEOUT_ERROR', message, 408, details);
    Object.setPrototypeOf(this, TimeoutError.prototype);
  }
}

/**
 * Rate limit error for too many requests
 */
export class RateLimitError extends BaseError {
  constructor(message: string = 'Too many requests, please wait before trying again', details?: any) {
    super('RATE_LIMIT_ERROR', message, 429, details);
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}

/**
 * Not found error for missing resources
 */
export class NotFoundError extends BaseError {
  constructor(message: string = 'Resource not found', details?: any) {
    super('NOT_FOUND_ERROR', message, 404, details);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Server error for 5xx responses
 */
export class ServerError extends BaseError {
  constructor(message: string = 'Server error, please try again later', details?: any) {
    super('SERVER_ERROR', message, 500, details);
    Object.setPrototypeOf(this, ServerError.prototype);
  }
}

/**
 * Type guard to check if error is a BaseError
 */
export const isBaseError = (error: any): error is BaseError => {
  return error instanceof BaseError;
};

/**
 * Type guard to check if error is a ValidationError
 */
export const isValidationError = (error: any): error is ValidationError => {
  return error instanceof ValidationError;
};

/**
 * Type guard to check if error is an APIError
 */
export const isAPIError = (error: any): error is APIError => {
  return error instanceof APIError;
};

/**
 * Type guard to check if error is an AuthenticationError
 */
export const isAuthenticationError = (error: any): error is AuthenticationError => {
  return error instanceof AuthenticationError;
};

/**
 * Type guard to check if error is an AuthorizationError
 */
export const isAuthorizationError = (error: any): error is AuthorizationError => {
  return error instanceof AuthorizationError;
};

/**
 * Type guard to check if error is a NetworkError
 */
export const isNetworkError = (error: any): error is NetworkError => {
  return error instanceof NetworkError;
};

/**
 * Type guard to check if error is a TimeoutError
 */
export const isTimeoutError = (error: any): error is TimeoutError => {
  return error instanceof TimeoutError;
};

/**
 * Type guard to check if error is a RateLimitError
 */
export const isRateLimitError = (error: any): error is RateLimitError => {
  return error instanceof RateLimitError;
};

/**
 * Type guard to check if error is a NotFoundError
 */
export const isNotFoundError = (error: any): error is NotFoundError => {
  return error instanceof NotFoundError;
};

/**
 * Type guard to check if error is a ServerError
 */
export const isServerError = (error: any): error is ServerError => {
  return error instanceof ServerError;
};
