import { logger } from './logger';
import { LOCAL_STORAGE_KEYS } from '../utils/constants';

/**
 * Token Manager Service
 * Handles secure storage, retrieval, and management of JWT tokens
 * 
 * Features:
 * - Store JWT token in localStorage (persists across sessions)
 * - Store token in memory state (cleared on page refresh)
 * - Retrieve token from localStorage or memory
 * - Clear token from localStorage and memory
 * - Validate token expiration
 * - Get token from memory state
 * - Check if token exists
 * - Decode token payload (without verification)
 */
class TokenManager {
  private tokenKey = LOCAL_STORAGE_KEYS.AUTH_TOKEN;
  private refreshTokenKey = LOCAL_STORAGE_KEYS.REFRESH_TOKEN;
  private memoryToken: string | null = null;
  private memoryRefreshToken: string | null = null;

  /**
   * Store JWT token in both localStorage and memory
   * localStorage persists across sessions, memory is cleared on page refresh
   * 
   * @param {string} token - JWT token to store
   * @returns {boolean} True if token was stored successfully
   * 
   * @example
   * const success = tokenManager.storeToken('eyJhbGc...');
   */
  storeToken(token: string): boolean {
    try {
      if (!token || typeof token !== 'string') {
        logger.warn('Invalid token provided to storeToken');
        return false;
      }

      // Store in localStorage for persistence
      localStorage.setItem(this.tokenKey, token);
      
      // Store in memory for quick access
      this.memoryToken = token;

      logger.debug('Token stored successfully');
      return true;
    } catch (error) {
      logger.error('Failed to store token', error);
      return false;
    }
  }

  /**
   * Retrieve JWT token from memory first, then localStorage
   * Memory is checked first for performance, falls back to localStorage
   * 
   * @returns {string | null} JWT token or null if not found
   * 
   * @example
   * const token = tokenManager.getToken();
   * if (token) {
   *   // Use token for API calls
   * }
   */
  getToken(): string | null {
    try {
      // Check memory first (faster)
      if (this.memoryToken) {
        return this.memoryToken;
      }

      // Fall back to localStorage
      const token = localStorage.getItem(this.tokenKey);
      if (token) {
        // Restore to memory for next access
        this.memoryToken = token;
        return token;
      }

      return null;
    } catch (error) {
      logger.error('Failed to retrieve token', error);
      return null;
    }
  }

  /**
   * Clear JWT token from both localStorage and memory
   * 
   * @returns {boolean} True if token was cleared successfully
   * 
   * @example
   * tokenManager.clearToken();
   * // Token is now cleared
   */
  clearToken(): boolean {
    try {
      // Clear from localStorage
      localStorage.removeItem(this.tokenKey);
      
      // Clear from memory
      this.memoryToken = null;

      logger.debug('Token cleared successfully');
      return true;
    } catch (error) {
      logger.error('Failed to clear token', error);
      return false;
    }
  }

  /**
   * Store refresh token in both localStorage and memory
   * 
   * @param {string} token - Refresh token to store
   * @returns {boolean} True if token was stored successfully
   * 
   * @example
   * tokenManager.storeRefreshToken('refresh_token_123');
   */
  storeRefreshToken(token: string): boolean {
    try {
      if (!token || typeof token !== 'string') {
        logger.warn('Invalid refresh token provided');
        return false;
      }

      // Store in localStorage for persistence
      localStorage.setItem(this.refreshTokenKey, token);
      
      // Store in memory for quick access
      this.memoryRefreshToken = token;

      logger.debug('Refresh token stored successfully');
      return true;
    } catch (error) {
      logger.error('Failed to store refresh token', error);
      return false;
    }
  }

  /**
   * Retrieve refresh token from memory first, then localStorage
   * 
   * @returns {string | null} Refresh token or null if not found
   * 
   * @example
   * const refreshToken = tokenManager.getRefreshToken();
   */
  getRefreshToken(): string | null {
    try {
      // Check memory first (faster)
      if (this.memoryRefreshToken) {
        return this.memoryRefreshToken;
      }

      // Fall back to localStorage
      const token = localStorage.getItem(this.refreshTokenKey);
      if (token) {
        // Restore to memory for next access
        this.memoryRefreshToken = token;
        return token;
      }

      return null;
    } catch (error) {
      logger.error('Failed to retrieve refresh token', error);
      return null;
    }
  }

  /**
   * Clear refresh token from both localStorage and memory
   * 
   * @returns {boolean} True if token was cleared successfully
   * 
   * @example
   * tokenManager.clearRefreshToken();
   */
  clearRefreshToken(): boolean {
    try {
      // Clear from localStorage
      localStorage.removeItem(this.refreshTokenKey);
      
      // Clear from memory
      this.memoryRefreshToken = null;

      logger.debug('Refresh token cleared successfully');
      return true;
    } catch (error) {
      logger.error('Failed to clear refresh token', error);
      return false;
    }
  }

  /**
   * Check if token exists in storage
   * 
   * @returns {boolean} True if token exists
   * 
   * @example
   * if (tokenManager.hasToken()) {
   *   // User is authenticated
   * }
   */
  hasToken(): boolean {
    return this.getToken() !== null;
  }

  /**
   * Check if refresh token exists in storage
   * 
   * @returns {boolean} True if refresh token exists
   * 
   * @example
   * if (tokenManager.hasRefreshToken()) {
   *   // Can refresh token
   * }
   */
  hasRefreshToken(): boolean {
    return this.getRefreshToken() !== null;
  }

  /**
   * Decode JWT token payload (without verification)
   * WARNING: This does NOT verify the token signature
   * Only use for reading token claims, not for security validation
   * 
   * @param {string} token - JWT token to decode
   * @returns {Record<string, any> | null} Decoded payload or null if invalid
   * 
   * @example
   * const payload = tokenManager.decodeToken(token);
   * if (payload && payload.exp) {
   *   const expiresAt = new Date(payload.exp * 1000);
   * }
   */
  decodeToken(token: string): Record<string, any> | null {
    try {
      if (!token || typeof token !== 'string') {
        return null;
      }

      // JWT format: header.payload.signature
      const parts = token.split('.');
      if (parts.length !== 3) {
        logger.warn('Invalid token format');
        return null;
      }

      // Decode payload (second part)
      const payload = parts[1];
      const decoded = JSON.parse(atob(payload));

      return decoded;
    } catch (error) {
      logger.error('Failed to decode token', error);
      return null;
    }
  }

  /**
   * Check if token is expired
   * Reads the 'exp' claim from token payload
   * 
   * @param {string} token - JWT token to check
   * @returns {boolean} True if token is expired
   * 
   * @example
   * if (tokenManager.isTokenExpired(token)) {
   *   // Token needs refresh
   * }
   */
  isTokenExpired(token: string): boolean {
    try {
      const payload = this.decodeToken(token);
      if (!payload || !payload.exp) {
        logger.warn('Token has no expiration claim');
        return true;
      }

      // exp is in seconds, convert to milliseconds
      const expiresAt = payload.exp * 1000;
      const now = Date.now();

      // Add 60 second buffer to refresh before actual expiration
      const bufferTime = 60 * 1000;
      return now >= (expiresAt - bufferTime);
    } catch (error) {
      logger.error('Failed to check token expiration', error);
      return true;
    }
  }

  /**
   * Get token expiration time
   * 
   * @param {string} token - JWT token
   * @returns {Date | null} Expiration date or null if not found
   * 
   * @example
   * const expiresAt = tokenManager.getTokenExpiration(token);
   * if (expiresAt) {
   *   console.log(`Token expires at ${expiresAt.toISOString()}`);
   * }
   */
  getTokenExpiration(token: string): Date | null {
    try {
      const payload = this.decodeToken(token);
      if (!payload || !payload.exp) {
        return null;
      }

      // exp is in seconds, convert to milliseconds
      return new Date(payload.exp * 1000);
    } catch (error) {
      logger.error('Failed to get token expiration', error);
      return null;
    }
  }

  /**
   * Get time until token expiration in seconds
   * 
   * @param {string} token - JWT token
   * @returns {number | null} Seconds until expiration or null if not found
   * 
   * @example
   * const secondsLeft = tokenManager.getTimeUntilExpiration(token);
   * if (secondsLeft && secondsLeft < 300) {
   *   // Token expires in less than 5 minutes, refresh it
   * }
   */
  getTimeUntilExpiration(token: string): number | null {
    try {
      const payload = this.decodeToken(token);
      if (!payload || !payload.exp) {
        return null;
      }

      const expiresAt = payload.exp * 1000;
      const now = Date.now();
      const secondsLeft = Math.floor((expiresAt - now) / 1000);

      return Math.max(0, secondsLeft);
    } catch (error) {
      logger.error('Failed to get time until expiration', error);
      return null;
    }
  }

  /**
   * Clear all tokens (both access and refresh)
   * Useful for logout or session cleanup
   * 
   * @returns {boolean} True if all tokens were cleared successfully
   * 
   * @example
   * tokenManager.clearAllTokens();
   * // All tokens are now cleared
   */
  clearAllTokens(): boolean {
    try {
      const tokenCleared = this.clearToken();
      const refreshTokenCleared = this.clearRefreshToken();

      logger.debug('All tokens cleared');
      return tokenCleared && refreshTokenCleared;
    } catch (error) {
      logger.error('Failed to clear all tokens', error);
      return false;
    }
  }

  /**
   * Get current token from memory state
   * This is the same as getToken() but explicitly for memory state
   * 
   * @returns {string | null} Token from memory or null
   * 
   * @example
   * const memoryToken = tokenManager.getMemoryToken();
   */
  getMemoryToken(): string | null {
    return this.memoryToken;
  }

  /**
   * Set token in memory state directly
   * Useful for restoring token from localStorage on app initialization
   * 
   * @param {string | null} token - Token to set in memory
   * 
   * @example
   * tokenManager.setMemoryToken(storedToken);
   */
  setMemoryToken(token: string | null): void {
    this.memoryToken = token;
  }

  /**
   * Restore tokens from localStorage to memory
   * Call this on app initialization to restore session
   * 
   * @returns {boolean} True if tokens were restored
   * 
   * @example
   * tokenManager.restoreFromStorage();
   * // Tokens are now available in memory
   */
  restoreFromStorage(): boolean {
    try {
      const token = localStorage.getItem(this.tokenKey);
      const refreshToken = localStorage.getItem(this.refreshTokenKey);

      if (token) {
        this.memoryToken = token;
      }
      if (refreshToken) {
        this.memoryRefreshToken = refreshToken;
      }

      logger.debug('Tokens restored from storage');
      return !!token;
    } catch (error) {
      logger.error('Failed to restore tokens from storage', error);
      return false;
    }
  }

  /**
   * Clear memory tokens (but keep localStorage)
   * Useful for clearing session without clearing persistent storage
   * 
   * @example
   * tokenManager.clearMemory();
   */
  clearMemory(): void {
    this.memoryToken = null;
    this.memoryRefreshToken = null;
    logger.debug('Memory tokens cleared');
  }
}

/**
 * Create singleton instance of TokenManager
 */
export const tokenManager = new TokenManager();

export default tokenManager;
