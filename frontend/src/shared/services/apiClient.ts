import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from 'axios';
import { getEnv, envConfig } from '../utils/env';

/**
 * Standard API response format
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    requestId: string;
    timestamp: string;
  };
}

/**
 * API error with standardized format
 */
export class ApiError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Generate unique request ID for tracking
 */
const generateRequestId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Get environment variable with fallback
 * Supports both Vite (import.meta.env) and Node.js (process.env)
 */
const getEnvVar = (key: string, fallback: string = ''): string => {
  return getEnv(key, fallback);
};

/**
 * Logger utility for API calls
 */
const logger = {
  debug: (message: string, data?: any) => {
    if (envConfig.logLevel === 'debug') {
      console.log(`[API DEBUG] ${message}`, data);
    }
  },
  info: (message: string, data?: any) => {
    if (['debug', 'info'].includes(envConfig.logLevel)) {
      console.log(`[API INFO] ${message}`, data);
    }
  },
  warn: (message: string, data?: any) => {
    console.warn(`[API WARN] ${message}`, data);
  },
  error: (message: string, data?: any) => {
    console.error(`[API ERROR] ${message}`, data);
  },
};

/**
 * Create and configure axios instance
 */
const createApiClient = (): AxiosInstance => {
  const baseURL = envConfig.apiBaseUrl;
  const timeout = envConfig.apiTimeout;

  const instance = axios.create({
    baseURL,
    timeout,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  /**
   * Request interceptor: Add token, request ID, and logging
   */
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const requestId = generateRequestId();
      config.headers['X-Request-ID'] = requestId;

      // Add token from localStorage if available
      const tokenKey = envConfig.tokenKey;
      const token = localStorage.getItem(tokenKey);
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }

      // Log request details
      logger.debug(`[${requestId}] ${config.method?.toUpperCase()} ${config.url}`, {
        params: config.params,
        data: config.data,
      });

      return config;
    },
    (error: AxiosError) => {
      logger.error('Request interceptor error', error);
      return Promise.reject(error);
    }
  );

  /**
   * Response interceptor: Handle errors and transform response
   */
  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      const requestId = response.config.headers['X-Request-ID'];
      logger.debug(`[${requestId}] Response ${response.status}`, {
        data: response.data,
      });

      // Transform response to standard format
      return {
        ...response,
        data: {
          success: true,
          data: response.data,
          meta: {
            requestId: requestId as string,
            timestamp: new Date().toISOString(),
          },
        },
      };
    },
    (error: AxiosError) => {
      const requestId = error.config?.headers['X-Request-ID'];
      const status = error.response?.status;
      const data = error.response?.data as any;

      logger.error(`[${requestId}] Error ${status}`, {
        message: error.message,
        data,
      });

      // Handle specific error codes
      if (status === 401) {
        // Unauthorized - redirect to login
        logger.warn('Unauthorized access - redirecting to login');
        const tokenKey = envConfig.tokenKey;
        localStorage.removeItem(tokenKey);
        localStorage.removeItem('user');
        window.location.href = '/login';

        return Promise.reject(
          new ApiError(
            'UNAUTHORIZED',
            'Session expired, please login again',
            401,
            data
          )
        );
      }

      if (status === 403) {
        // Forbidden - user lacks permission
        logger.warn('Access forbidden');
        return Promise.reject(
          new ApiError(
            'FORBIDDEN',
            "You don't have permission to perform this action",
            403,
            data
          )
        );
      }

      if (status === 429) {
        // Rate limited
        logger.warn('Rate limit exceeded');
        return Promise.reject(
          new ApiError(
            'RATE_LIMITED',
            'Too many requests, please wait before trying again',
            429,
            data
          )
        );
      }

      if (status === 404) {
        // Not found
        logger.warn('Resource not found');
        return Promise.reject(
          new ApiError(
            'NOT_FOUND',
            'Resource not found',
            404,
            data
          )
        );
      }

      if (status === 400) {
        // Validation error
        logger.warn('Validation error', data);
        return Promise.reject(
          new ApiError(
            'VALIDATION_ERROR',
            data?.message || 'Validation failed',
            400,
            data?.errors || data
          )
        );
      }

      if (status === 500) {
        // Server error
        logger.error('Server error');
        return Promise.reject(
          new ApiError(
            'SERVER_ERROR',
            'Server error, please try again later',
            500,
            data
          )
        );
      }

      if (!status) {
        // Network error
        logger.error('Network error', error.message);
        return Promise.reject(
          new ApiError(
            'NETWORK_ERROR',
            'Connection failed, please check your internet connection',
            undefined,
            { originalError: error.message }
          )
        );
      }

      // Generic error
      logger.error('Unknown error', error);
      return Promise.reject(
        new ApiError(
          'UNKNOWN_ERROR',
          error.message || 'An unexpected error occurred',
          status,
          data
        )
      );
    }
  );

  return instance;
};

/**
 * Create API client instance
 */
const apiClient = createApiClient();

/**
 * Retry logic with exponential backoff
 */
const retryRequest = async <T = any>(
  requestFn: () => Promise<AxiosResponse<T>>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<AxiosResponse<T>> => {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error as Error;

      // Don't retry on client errors (4xx) except 429
      if (
        error instanceof AxiosError &&
        error.response?.status &&
        error.response.status >= 400 &&
        error.response.status < 500 &&
        error.response.status !== 429
      ) {
        throw error;
      }

      // Don't retry on last attempt
      if (attempt === maxRetries - 1) {
        throw error;
      }

      // Exponential backoff
      const delay = baseDelay * Math.pow(2, attempt);
      logger.debug(`Retrying request (attempt ${attempt + 1}/${maxRetries}) after ${delay}ms`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
};

/**
 * API client methods
 */
export const api = {
  /**
   * GET request
   */
  get: async <T = any>(url: string, config?: AxiosRequestConfig) => {
    return retryRequest(() => apiClient.get<T>(url, config));
  },

  /**
   * POST request
   */
  post: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => {
    return retryRequest(() => apiClient.post<T>(url, data, config));
  },

  /**
   * PUT request
   */
  put: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => {
    return retryRequest(() => apiClient.put<T>(url, data, config));
  },

  /**
   * PATCH request
   */
  patch: async <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => {
    return retryRequest(() => apiClient.patch<T>(url, data, config));
  },

  /**
   * DELETE request
   */
  delete: async <T = any>(url: string, config?: AxiosRequestConfig) => {
    return retryRequest(() => apiClient.delete<T>(url, config));
  },

  /**
   * Get raw axios instance for advanced usage
   */
  getInstance: () => apiClient,
};

export default api;
