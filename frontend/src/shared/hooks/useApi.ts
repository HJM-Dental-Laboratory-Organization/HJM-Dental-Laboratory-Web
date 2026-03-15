import { useState, useCallback, useRef, useEffect } from 'react';
import { AxiosRequestConfig } from 'axios';
import axios from 'axios';
import { api } from '../../services/axiosInstance';

/**
 * Generic type for API response data
 */
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

/**
 * Configuration options for useApi hook
 */
export interface UseApiConfig extends AxiosRequestConfig {
  autoExecute?: boolean;
}

/**
 * Return type for useApi hook
 */
export interface UseApiReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  execute: (url: string, config?: AxiosRequestConfig) => Promise<T>;
}

/**
 * Custom hook for handling API calls with loading and error states
 * 
 * Manages:
 * - Loading state during API calls
 * - Error state on failures
 * - Request cancellation on component unmount
 * - Integration with AuthContext for token management
 * 
 * @template T - Type of data returned by the API
 * @param {string} [initialUrl] - Optional initial URL for the API call
 * @param {UseApiConfig} [config] - Optional axios configuration
 * @returns {UseApiReturn<T>} Object containing data, loading, error, and execute function
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { data, loading, error, execute } = useApi<User>();
 *   
 *   useEffect(() => {
 *     execute('/users/1');
 *   }, [execute]);
 *   
 *   if (loading) return <div>Loading...</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *   
 *   return <div>{data?.fullName}</div>;
 * }
 * ```
 */
export const useApi = <T = any>(
  initialUrl?: string,
  config?: UseApiConfig
): UseApiReturn<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Store cancel token source to cancel requests on unmount
  const cancelTokenSourceRef = useRef<any>(null);

  /**
   * Execute API call with given URL and optional config
   * Handles loading/error states and request cancellation
   */
  const execute = useCallback(
    async (url: string, requestConfig?: AxiosRequestConfig): Promise<T> => {
      // Cancel any previous request
      if (cancelTokenSourceRef.current) {
        cancelTokenSourceRef.current.cancel('Request cancelled due to new request');
      }

      // Create new cancel token for this request
      cancelTokenSourceRef.current = axios.CancelToken.source();

      setLoading(true);
      setError(null);

      try {
        const mergedConfig: AxiosRequestConfig = {
          ...config,
          ...requestConfig,
          cancelToken: cancelTokenSourceRef.current.token,
        };

        const response = await api.get<ApiResponse<T>>(url, mergedConfig);
        const responseData = response.data.data || response.data;

        setData(responseData as T);
        return responseData as T;
      } catch (err) {
        // Don't set error if request was cancelled
        if (!axios.isCancel(err)) {
          const error = err instanceof Error ? err : new Error('An error occurred');
          setError(error);
          throw error;
        }
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [config]
  );

  /**
   * Cancel any pending requests on component unmount
   */
  useEffect(() => {
    return () => {
      if (cancelTokenSourceRef.current) {
        cancelTokenSourceRef.current.cancel('Component unmounted');
      }
    };
  }, []);

  /**
   * Auto-execute if initialUrl is provided and autoExecute is true
   */
  useEffect(() => {
    if (initialUrl && config?.autoExecute !== false) {
      execute(initialUrl).catch(() => {
        // Error is already handled in execute
      });
    }
  }, [initialUrl, config?.autoExecute, execute]);

  return {
    data,
    loading,
    error,
    execute,
  };
};

export default useApi;
