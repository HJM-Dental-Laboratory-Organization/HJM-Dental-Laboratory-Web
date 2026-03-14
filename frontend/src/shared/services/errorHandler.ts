import { AxiosError } from 'axios';
import { logger } from './logger';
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
  isValidationError,
  isAuthenticationError,
  isAuthorizationError,
  isNetworkError,
  isTimeoutError,
  isRateLimitError,
  isNotFoundError,
  isServerError,
} from '../utils/errors';

/**
 * Standardized error response
 */
export interface ErrorResponse {
  code: string;
  message: string;
  userMessage: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  statusCode?: number;
  details?: any;
  timestamp: string;
}

/**
 * Error handler service
 */
class ErrorHandler {
  /**
   * Handle error and return standardized error response
   */
  handle(error: any): ErrorResponse {
    logger.error('Error occurred', error);

    // Handle custom errors
    if (error instanceof BaseError) {
      return this.handleBaseError(error);
    }

    // Handle Axios errors
    if (error instanceof AxiosError) {
      return this.handleAxiosError(error);
    }

    // Handle standard Error
    if (error instanceof Error) {
      return this.handleStandardError(error);
    }

    // Handle unknown errors
    return this.handleUnknownError(error);
  }

  /**
   * Handle BaseError instances
   */
  private handleBaseError(error: BaseError): ErrorResponse {
    const userMessage = this.getUserMessage(error);
    const severity = this.determineSeverity(error);

    return {
      code: error.code,
      message: error.message,
      userMessage,
      severity,
      statusCode: error.statusCode,
      details: error.details,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Handle Axios errors
   */
  private handleAxiosError(error: AxiosError): ErrorResponse {
    const status = error.response?.status;
    const data = error.response?.data as any;

    // Handle specific status codes
    if (status === 400) {
      const validationError = new ValidationError(
        data?.message || 'Validation failed',
        data?.errors || data
      );
      return this.handleBaseError(validationError);
    }

    if (status === 401) {
      const authError = new AuthenticationError(
        data?.message || 'Session expired, please login again'
      );
      return this.handleBaseError(authError);
    }

    if (status === 403) {
      const authzError = new AuthorizationError(
        data?.message || "You don't have permission to perform this action"
      );
      return this.handleBaseError(authzError);
    }

    if (status === 404) {
      const notFoundError = new NotFoundError(
        data?.message || 'Resource not found'
      );
      return this.handleBaseError(notFoundError);
    }

    if (status === 408) {
      const timeoutError = new TimeoutError(
        data?.message || 'Request timed out, please try again'
      );
      return this.handleBaseError(timeoutError);
    }

    if (status === 429) {
      const rateLimitError = new RateLimitError(
        data?.message || 'Too many requests, please wait before trying again'
      );
      return this.handleBaseError(rateLimitError);
    }

    if (status && status >= 500) {
      const serverError = new ServerError(
        data?.message || 'Server error, please try again later'
      );
      return this.handleBaseError(serverError);
    }

    if (!status) {
      const networkError = new NetworkError(
        error.message || 'Connection failed, please check your internet connection'
      );
      return this.handleBaseError(networkError);
    }

    // Generic API error
    const apiError = new APIError(
      error.message || 'An error occurred',
      status,
      data
    );
    return this.handleBaseError(apiError);
  }

  /**
   * Handle standard Error instances
   */
  private handleStandardError(error: Error): ErrorResponse {
    const userMessage = 'An unexpected error occurred. Please try again.';
    const severity = 'high' as const;

    return {
      code: 'UNKNOWN_ERROR',
      message: error.message,
      userMessage,
      severity,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Handle unknown errors
   */
  private handleUnknownError(error: any): ErrorResponse {
    const userMessage = 'An unexpected error occurred. Please try again.';
    const severity = 'high' as const;

    return {
      code: 'UNKNOWN_ERROR',
      message: String(error) || 'Unknown error',
      userMessage,
      severity,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Get user-friendly error message
   */
  getUserMessage(error: BaseError | ErrorResponse): string {
    if ('userMessage' in error) {
      return error.userMessage;
    }

    if (isValidationError(error)) {
      return 'Please check your input and try again.';
    }

    if (isAuthenticationError(error)) {
      return 'Your session has expired. Please log in again.';
    }

    if (isAuthorizationError(error)) {
      return "You don't have permission to perform this action.";
    }

    if (isNetworkError(error)) {
      return 'Connection failed. Please check your internet connection.';
    }

    if (isTimeoutError(error)) {
      return 'The request took too long. Please try again.';
    }

    if (isRateLimitError(error)) {
      return 'Too many requests. Please wait a moment and try again.';
    }

    if (isNotFoundError(error)) {
      return 'The resource you are looking for was not found.';
    }

    if (isServerError(error)) {
      return 'Server error. Please try again later.';
    }

    return error.message || 'An unexpected error occurred.';
  }

  /**
   * Determine error severity
   */
  determineSeverity(error: BaseError): 'low' | 'medium' | 'high' | 'critical' {
    if (isValidationError(error)) {
      return 'low';
    }

    if (isAuthenticationError(error)) {
      return 'high';
    }

    if (isAuthorizationError(error)) {
      return 'medium';
    }

    if (isNetworkError(error)) {
      return 'high';
    }

    if (isTimeoutError(error)) {
      return 'medium';
    }

    if (isRateLimitError(error)) {
      return 'medium';
    }

    if (isNotFoundError(error)) {
      return 'low';
    }

    if (isServerError(error)) {
      return 'critical';
    }

    return 'high';
  }

  /**
   * Log error with context
   */
  logError(error: any, context?: Record<string, any>): void {
    const errorResponse = this.handle(error);
    logger.error(errorResponse.message, error, {
      ...errorResponse,
      ...context,
    });
  }

  /**
   * Check if error is retryable
   */
  isRetryable(error: any): boolean {
    if (error instanceof AxiosError) {
      const status = error.response?.status;
      // Retry on network errors, timeouts, and 5xx errors
      return !status || status === 408 || status === 429 || (status >= 500 && status < 600);
    }

    if (isNetworkError(error) || isTimeoutError(error) || isRateLimitError(error) || isServerError(error)) {
      return true;
    }

    return false;
  }

  /**
   * Get retry delay in milliseconds
   */
  getRetryDelay(attempt: number, baseDelay: number = 1000): number {
    // Exponential backoff with jitter
    const exponentialDelay = baseDelay * Math.pow(2, attempt);
    const jitter = Math.random() * 0.1 * exponentialDelay;
    return exponentialDelay + jitter;
  }
}

/**
 * Create singleton error handler instance
 */
export const errorHandler = new ErrorHandler();

export default errorHandler;
