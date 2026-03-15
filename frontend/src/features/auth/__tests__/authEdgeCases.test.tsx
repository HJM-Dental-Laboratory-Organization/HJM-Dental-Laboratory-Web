import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../../../context/AuthContext';
import { STORAGE_KEYS } from '../../../constants';
import { User } from '../../../types';

// Mock the axios instance
jest.mock('../../../services/axiosInstance', () => ({
  api: {
    post: jest.fn(),
    put: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}));

import { api } from '../../../services/axiosInstance';

describe('Authentication Edge Cases and Error Scenarios', () => {
  const mockUser: User = {
    userID: 1,
    username: 'testuser',
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'staff',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe('Storage Errors', () => {
    it('should handle localStorage quota exceeded', async () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const mockResponse = {
        data: {
          data: {
            token: 'jwt-token-123',
            user: mockUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'password123');
        } catch (error) {
          // Expected
        }
      });

      setItemSpy.mockRestore();
    });

    it('should handle localStorage access denied', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Access denied');
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();

      getItemSpy.mockRestore();
    });

    it('should handle localStorage removal errors', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      const removeItemSpy = jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      act(() => {
        result.current.logout();
      });

      removeItemSpy.mockRestore();
    });
  });

  describe('Malformed Data Handling', () => {
    it('should handle corrupted user JSON in localStorage', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, '{invalid json}');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toBeNull();
        expect(result.current.token).toBeNull();
      });

      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBeNull();
      consoleSpy.mockRestore();
    });

    it('should handle null user data in localStorage', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, 'null');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toBeNull();
      });
    });

    it('should handle empty string user data', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, '');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toBeNull();
      });

      consoleSpy.mockRestore();
    });

    it('should handle incomplete user object', async () => {
      const incompleteUser = { userID: 1, email: 'test@example.com' };
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(incompleteUser));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user).toBeDefined();
        expect(result.current.user?.userID).toBe(1);
      });
    });
  });

  describe('API Error Scenarios', () => {
    it('should handle network timeout', async () => {
      const timeoutError = new Error('Network timeout');
      (api.post as jest.Mock).mockRejectedValue(timeoutError);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'password123');
        } catch (error) {
          // Expected
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      consoleSpy.mockRestore();
    });

    it('should handle 401 Unauthorized response', async () => {
      const unauthorizedError = {
        response: {
          status: 401,
          data: { error: { message: 'Invalid credentials' } },
        },
      };
      (api.post as jest.Mock).mockRejectedValue(unauthorizedError);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'wrongpassword');
        } catch (error) {
          // Expected
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      consoleSpy.mockRestore();
    });

    it('should handle 500 Server error response', async () => {
      const serverError = {
        response: {
          status: 500,
          data: { error: { message: 'Internal server error' } },
        },
      };
      (api.post as jest.Mock).mockRejectedValue(serverError);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'password123');
        } catch (error) {
          // Expected
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      consoleSpy.mockRestore();
    });

    it('should handle malformed API response', async () => {
      const malformedResponse = {
        data: {
          // Missing 'data' field
          success: true,
        },
      };
      (api.post as jest.Mock).mockResolvedValue(malformedResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'password123');
        } catch (error) {
          // Expected
        }
      });

      consoleSpy.mockRestore();
    });

    it('should handle missing token in API response', async () => {
      const responseWithoutToken = {
        data: {
          data: {
            // Missing token
            user: mockUser,
          },
        },
      };
      (api.post as jest.Mock).mockResolvedValue(responseWithoutToken);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'password123');
        } catch (error) {
          // Expected
        }
      });

      consoleSpy.mockRestore();
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle concurrent login attempts', async () => {
      const mockResponse = {
        data: {
          data: {
            token: 'jwt-token-123',
            user: mockUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        // Attempt concurrent logins
        const promise1 = result.current.login('test@example.com', 'password123');
        const promise2 = result.current.login('test@example.com', 'password123');

        await Promise.all([promise1, promise2]);
      });

      expect(result.current.isAuthenticated).toBe(true);
      expect(api.post).toHaveBeenCalledTimes(2);
    });

    it('should handle login and logout race condition', async () => {
      const mockResponse = {
        data: {
          data: {
            token: 'jwt-token-123',
            user: mockUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        const loginPromise = result.current.login('test@example.com', 'password123');
        result.current.logout();
        await loginPromise;
      });

      // Final state should be logged out
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should handle rapid login/logout cycles', async () => {
      const mockResponse = {
        data: {
          data: {
            token: 'jwt-token-123',
            user: mockUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        for (let i = 0; i < 3; i++) {
          await result.current.login('test@example.com', 'password123');
          result.current.logout();
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('Token Edge Cases', () => {
    it('should handle token with special characters', async () => {
      const specialToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

      const mockResponse = {
        data: {
          data: {
            token: specialToken,
            user: mockUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.token).toBe(specialToken);
      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBe(specialToken);
    });

    it('should handle very long token', async () => {
      const longToken = 'x'.repeat(10000);

      const mockResponse = {
        data: {
          data: {
            token: longToken,
            user: mockUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.token).toBe(longToken);
    });

    it('should handle empty token string', async () => {
      const mockResponse = {
        data: {
          data: {
            token: '',
            user: mockUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'password123');
        } catch (error) {
          // Expected
        }
      });

      consoleSpy.mockRestore();
    });
  });

  describe('User Data Edge Cases', () => {
    it('should handle user with missing optional fields', async () => {
      const minimalUser = {
        userID: 1,
        email: 'test@example.com',
        role: 'staff',
      };

      const mockResponse = {
        data: {
          data: {
            token: 'jwt-token-123',
            user: minimalUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.user).toBeDefined();
      expect(result.current.user?.userID).toBe(1);
    });

    it('should handle user with extra fields', async () => {
      const userWithExtra = {
        ...mockUser,
        extraField1: 'value1',
        extraField2: 'value2',
        metadata: { custom: 'data' },
      };

      const mockResponse = {
        data: {
          data: {
            token: 'jwt-token-123',
            user: userWithExtra,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.user).toBeDefined();
      expect(result.current.user?.userID).toBe(mockUser.userID);
    });

    it('should handle user with null role', async () => {
      const userWithNullRole = {
        ...mockUser,
        role: null,
      };

      const mockResponse = {
        data: {
          data: {
            token: 'jwt-token-123',
            user: userWithNullRole,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.user).toBeDefined();
    });
  });

  describe('State Consistency', () => {
    it('should maintain consistent state after failed login', async () => {
      const mockError = new Error('Invalid credentials');
      (api.post as jest.Mock).mockRejectedValue(mockError);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'wrongpassword');
        } catch (error) {
          // Expected
        }
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBeNull();

      consoleSpy.mockRestore();
    });

    it('should maintain consistent state after failed registration', async () => {
      const mockError = new Error('Email already exists');
      (api.post as jest.Mock).mockRejectedValue(mockError);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        try {
          await result.current.register({
            email: 'existing@example.com',
            password: 'Password123',
            fullName: 'Test User',
            username: 'testuser',
          });
        } catch (error) {
          // Expected
        }
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);

      consoleSpy.mockRestore();
    });
  });
});
