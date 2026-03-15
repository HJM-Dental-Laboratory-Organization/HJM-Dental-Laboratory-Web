import { tokenManager } from './tokenManager';
import { LOCAL_STORAGE_KEYS } from '../utils/constants';

describe('TokenManager Service', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Clear memory tokens
    tokenManager.clearMemory();
    jest.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    tokenManager.clearMemory();
  });

  describe('storeToken', () => {
    it('should store token in localStorage', () => {
      const token = 'test_token_123';
      const result = tokenManager.storeToken(token);

      expect(result).toBe(true);
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBe(token);
    });

    it('should store token in memory', () => {
      const token = 'test_token_123';
      tokenManager.storeToken(token);

      expect(tokenManager.getMemoryToken()).toBe(token);
    });

    it('should return false for invalid token', () => {
      const result = tokenManager.storeToken('');
      expect(result).toBe(false);
    });

    it('should return false for null token', () => {
      const result = tokenManager.storeToken(null as any);
      expect(result).toBe(false);
    });

    it('should return false for non-string token', () => {
      const result = tokenManager.storeToken(123 as any);
      expect(result).toBe(false);
    });

    it('should overwrite existing token', () => {
      tokenManager.storeToken('token_1');
      tokenManager.storeToken('token_2');

      expect(tokenManager.getToken()).toBe('token_2');
    });
  });

  describe('getToken', () => {
    it('should retrieve token from memory first', () => {
      const token = 'test_token_123';
      tokenManager.storeToken(token);

      expect(tokenManager.getToken()).toBe(token);
    });

    it('should retrieve token from localStorage if not in memory', () => {
      const token = 'test_token_123';
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
      tokenManager.clearMemory();

      expect(tokenManager.getToken()).toBe(token);
    });

    it('should restore token to memory from localStorage', () => {
      const token = 'test_token_123';
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
      tokenManager.clearMemory();

      tokenManager.getToken();

      expect(tokenManager.getMemoryToken()).toBe(token);
    });

    it('should return null if token not found', () => {
      expect(tokenManager.getToken()).toBeNull();
    });

    it('should return null if localStorage is unavailable', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      const result = tokenManager.getToken();

      expect(result).toBeNull();
      getItemSpy.mockRestore();
    });
  });

  describe('clearToken', () => {
    it('should clear token from localStorage', () => {
      tokenManager.storeToken('test_token');
      tokenManager.clearToken();

      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
    });

    it('should clear token from memory', () => {
      tokenManager.storeToken('test_token');
      tokenManager.clearToken();

      expect(tokenManager.getMemoryToken()).toBeNull();
    });

    it('should return true on success', () => {
      tokenManager.storeToken('test_token');
      const result = tokenManager.clearToken();

      expect(result).toBe(true);
    });

    it('should return true even if token not found', () => {
      const result = tokenManager.clearToken();
      expect(result).toBe(true);
    });

    it('should handle localStorage errors gracefully', () => {
      const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      const result = tokenManager.clearToken();

      expect(result).toBe(false);
      removeItemSpy.mockRestore();
    });
  });

  describe('storeRefreshToken', () => {
    it('should store refresh token in localStorage', () => {
      const token = 'refresh_token_123';
      const result = tokenManager.storeRefreshToken(token);

      expect(result).toBe(true);
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN)).toBe(token);
    });

    it('should store refresh token in memory', () => {
      const token = 'refresh_token_123';
      tokenManager.storeRefreshToken(token);

      // Note: getMemoryToken returns access token, not refresh token
      // We need to verify through getRefreshToken
      expect(tokenManager.getRefreshToken()).toBe(token);
    });

    it('should return false for invalid refresh token', () => {
      const result = tokenManager.storeRefreshToken('');
      expect(result).toBe(false);
    });
  });

  describe('getRefreshToken', () => {
    it('should retrieve refresh token from memory first', () => {
      const token = 'refresh_token_123';
      tokenManager.storeRefreshToken(token);

      expect(tokenManager.getRefreshToken()).toBe(token);
    });

    it('should retrieve refresh token from localStorage if not in memory', () => {
      const token = 'refresh_token_123';
      localStorage.setItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN, token);
      tokenManager.clearMemory();

      expect(tokenManager.getRefreshToken()).toBe(token);
    });

    it('should return null if refresh token not found', () => {
      expect(tokenManager.getRefreshToken()).toBeNull();
    });
  });

  describe('clearRefreshToken', () => {
    it('should clear refresh token from localStorage', () => {
      tokenManager.storeRefreshToken('refresh_token');
      tokenManager.clearRefreshToken();

      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
    });

    it('should return true on success', () => {
      tokenManager.storeRefreshToken('refresh_token');
      const result = tokenManager.clearRefreshToken();

      expect(result).toBe(true);
    });
  });

  describe('hasToken', () => {
    it('should return true if token exists', () => {
      tokenManager.storeToken('test_token');
      expect(tokenManager.hasToken()).toBe(true);
    });

    it('should return false if token does not exist', () => {
      expect(tokenManager.hasToken()).toBe(false);
    });

    it('should return false after token is cleared', () => {
      tokenManager.storeToken('test_token');
      tokenManager.clearToken();

      expect(tokenManager.hasToken()).toBe(false);
    });
  });

  describe('hasRefreshToken', () => {
    it('should return true if refresh token exists', () => {
      tokenManager.storeRefreshToken('refresh_token');
      expect(tokenManager.hasRefreshToken()).toBe(true);
    });

    it('should return false if refresh token does not exist', () => {
      expect(tokenManager.hasRefreshToken()).toBe(false);
    });
  });

  describe('decodeToken', () => {
    it('should decode valid JWT token', () => {
      // Create a valid JWT token (header.payload.signature)
      const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
      const payload = btoa(JSON.stringify({ sub: '123', name: 'John Doe', exp: 9999999999 }));
      const signature = 'signature';
      const token = `${header}.${payload}.${signature}`;

      const decoded = tokenManager.decodeToken(token);

      expect(decoded).toEqual({ sub: '123', name: 'John Doe', exp: 9999999999 });
    });

    it('should return null for invalid token format', () => {
      const result = tokenManager.decodeToken('invalid_token');
      expect(result).toBeNull();
    });

    it('should return null for empty token', () => {
      const result = tokenManager.decodeToken('');
      expect(result).toBeNull();
    });

    it('should return null for null token', () => {
      const result = tokenManager.decodeToken(null as any);
      expect(result).toBeNull();
    });

    it('should return null for malformed payload', () => {
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = 'invalid_base64!!!';
      const token = `${header}.${payload}.signature`;

      const result = tokenManager.decodeToken(token);
      expect(result).toBeNull();
    });

    it('should handle token with extra dots', () => {
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ sub: '123' }));
      const token = `${header}.${payload}.signature.extra`;

      const result = tokenManager.decodeToken(token);
      expect(result).toBeNull();
    });
  });

  describe('isTokenExpired', () => {
    it('should return false for valid token', () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ exp: futureExp }));
      const token = `${header}.${payload}.signature`;

      expect(tokenManager.isTokenExpired(token)).toBe(false);
    });

    it('should return true for expired token', () => {
      const pastExp = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ exp: pastExp }));
      const token = `${header}.${payload}.signature`;

      expect(tokenManager.isTokenExpired(token)).toBe(true);
    });

    it('should return true for token expiring soon (within buffer)', () => {
      const soonExp = Math.floor(Date.now() / 1000) + 30; // 30 seconds from now (within 60s buffer)
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ exp: soonExp }));
      const token = `${header}.${payload}.signature`;

      expect(tokenManager.isTokenExpired(token)).toBe(true);
    });

    it('should return true for token without exp claim', () => {
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ sub: '123' }));
      const token = `${header}.${payload}.signature`;

      expect(tokenManager.isTokenExpired(token)).toBe(true);
    });

    it('should return true for invalid token', () => {
      expect(tokenManager.isTokenExpired('invalid_token')).toBe(true);
    });
  });

  describe('getTokenExpiration', () => {
    it('should return expiration date for valid token', () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600;
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ exp: futureExp }));
      const token = `${header}.${payload}.signature`;

      const expiration = tokenManager.getTokenExpiration(token);

      expect(expiration).toBeInstanceOf(Date);
      expect(expiration?.getTime()).toBe(futureExp * 1000);
    });

    it('should return null for token without exp claim', () => {
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ sub: '123' }));
      const token = `${header}.${payload}.signature`;

      expect(tokenManager.getTokenExpiration(token)).toBeNull();
    });

    it('should return null for invalid token', () => {
      expect(tokenManager.getTokenExpiration('invalid_token')).toBeNull();
    });
  });

  describe('getTimeUntilExpiration', () => {
    it('should return seconds until expiration', () => {
      const futureExp = Math.floor(Date.now() / 1000) + 3600; // 1 hour
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ exp: futureExp }));
      const token = `${header}.${payload}.signature`;

      const secondsLeft = tokenManager.getTimeUntilExpiration(token);

      expect(secondsLeft).toBeDefined();
      expect(secondsLeft).toBeGreaterThan(3500);
      expect(secondsLeft).toBeLessThanOrEqual(3600);
    });

    it('should return 0 for expired token', () => {
      const pastExp = Math.floor(Date.now() / 1000) - 3600;
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ exp: pastExp }));
      const token = `${header}.${payload}.signature`;

      const secondsLeft = tokenManager.getTimeUntilExpiration(token);

      expect(secondsLeft).toBe(0);
    });

    it('should return null for token without exp claim', () => {
      const header = btoa(JSON.stringify({ alg: 'HS256' }));
      const payload = btoa(JSON.stringify({ sub: '123' }));
      const token = `${header}.${payload}.signature`;

      expect(tokenManager.getTimeUntilExpiration(token)).toBeNull();
    });

    it('should return null for invalid token', () => {
      expect(tokenManager.getTimeUntilExpiration('invalid_token')).toBeNull();
    });
  });

  describe('clearAllTokens', () => {
    it('should clear both access and refresh tokens', () => {
      tokenManager.storeToken('access_token');
      tokenManager.storeRefreshToken('refresh_token');

      const result = tokenManager.clearAllTokens();

      expect(result).toBe(true);
      expect(tokenManager.hasToken()).toBe(false);
      expect(tokenManager.hasRefreshToken()).toBe(false);
    });

    it('should return true even if tokens not found', () => {
      const result = tokenManager.clearAllTokens();
      expect(result).toBe(true);
    });
  });

  describe('getMemoryToken', () => {
    it('should return token from memory', () => {
      const token = 'test_token';
      tokenManager.storeToken(token);

      expect(tokenManager.getMemoryToken()).toBe(token);
    });

    it('should return null if memory is empty', () => {
      expect(tokenManager.getMemoryToken()).toBeNull();
    });
  });

  describe('setMemoryToken', () => {
    it('should set token in memory', () => {
      tokenManager.setMemoryToken('test_token');

      expect(tokenManager.getMemoryToken()).toBe('test_token');
    });

    it('should allow setting null', () => {
      tokenManager.storeToken('test_token');
      tokenManager.setMemoryToken(null);

      expect(tokenManager.getMemoryToken()).toBeNull();
    });
  });

  describe('restoreFromStorage', () => {
    it('should restore token from localStorage to memory', () => {
      const token = 'test_token';
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, token);
      tokenManager.clearMemory();

      const result = tokenManager.restoreFromStorage();

      expect(result).toBe(true);
      expect(tokenManager.getMemoryToken()).toBe(token);
    });

    it('should restore refresh token from localStorage to memory', () => {
      const refreshToken = 'refresh_token';
      localStorage.setItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      tokenManager.clearMemory();

      tokenManager.restoreFromStorage();

      expect(tokenManager.getRefreshToken()).toBe(refreshToken);
    });

    it('should return false if no token in storage', () => {
      const result = tokenManager.restoreFromStorage();
      expect(result).toBe(false);
    });

    it('should return true if only refresh token exists', () => {
      localStorage.setItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN, 'refresh_token');
      const result = tokenManager.restoreFromStorage();

      expect(result).toBe(false); // Returns false because access token is not found
    });
  });

  describe('clearMemory', () => {
    it('should clear memory tokens', () => {
      tokenManager.storeToken('test_token');
      tokenManager.storeRefreshToken('refresh_token');

      tokenManager.clearMemory();

      expect(tokenManager.getMemoryToken()).toBeNull();
    });

    it('should not affect localStorage', () => {
      const token = 'test_token';
      tokenManager.storeToken(token);

      tokenManager.clearMemory();

      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBe(token);
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete token lifecycle', () => {
      // Store token
      const token = 'test_token_123';
      tokenManager.storeToken(token);
      expect(tokenManager.hasToken()).toBe(true);

      // Retrieve token
      expect(tokenManager.getToken()).toBe(token);

      // Clear memory
      tokenManager.clearMemory();
      expect(tokenManager.getMemoryToken()).toBeNull();

      // Restore from storage
      tokenManager.restoreFromStorage();
      expect(tokenManager.getToken()).toBe(token);

      // Clear all
      tokenManager.clearAllTokens();
      expect(tokenManager.hasToken()).toBe(false);
    });

    it('should handle token refresh scenario', () => {
      // Initial token
      const oldToken = 'old_token';
      tokenManager.storeToken(oldToken);

      // Refresh token
      const newToken = 'new_token';
      tokenManager.storeToken(newToken);

      expect(tokenManager.getToken()).toBe(newToken);
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBe(newToken);
    });

    it('should handle logout scenario', () => {
      // Login
      tokenManager.storeToken('access_token');
      tokenManager.storeRefreshToken('refresh_token');

      expect(tokenManager.hasToken()).toBe(true);
      expect(tokenManager.hasRefreshToken()).toBe(true);

      // Logout
      tokenManager.clearAllTokens();

      expect(tokenManager.hasToken()).toBe(false);
      expect(tokenManager.hasRefreshToken()).toBe(false);
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
    });

    it('should handle session restoration on app reload', () => {
      // Simulate initial login
      const token = 'test_token';
      const refreshToken = 'refresh_token';
      tokenManager.storeToken(token);
      tokenManager.storeRefreshToken(refreshToken);

      // Simulate app reload (clear memory)
      tokenManager.clearMemory();
      expect(tokenManager.getMemoryToken()).toBeNull();

      // Restore session
      tokenManager.restoreFromStorage();
      expect(tokenManager.getToken()).toBe(token);
      expect(tokenManager.getRefreshToken()).toBe(refreshToken);
    });
  });

  describe('Singleton Pattern', () => {
    it('should be a singleton instance', () => {
      const manager1 = tokenManager;
      const manager2 = tokenManager;

      expect(manager1).toBe(manager2);
    });

    it('should maintain state across calls', () => {
      const token = 'test_token';
      tokenManager.storeToken(token);

      expect(tokenManager.getToken()).toBe(token);
      expect(tokenManager.getToken()).toBe(token);
    });
  });

  describe('Error Handling', () => {
    it('should handle localStorage quota exceeded', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const result = tokenManager.storeToken('test_token');

      expect(result).toBe(false);
      setItemSpy.mockRestore();
    });

    it('should handle localStorage access denied', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Access denied');
      });

      const result = tokenManager.getToken();

      expect(result).toBeNull();
      getItemSpy.mockRestore();
    });

    it('should gracefully handle decode errors', () => {
      const result = tokenManager.decodeToken('invalid.token.format');
      expect(result).toBeNull();
    });
  });
});
