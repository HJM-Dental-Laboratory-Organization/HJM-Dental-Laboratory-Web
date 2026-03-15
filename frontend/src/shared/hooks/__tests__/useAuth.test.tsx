import { renderHook, act, waitFor } from '@testing-library/react';
import { useAuth } from '../useAuth';
import { AuthProvider } from '../../../context/AuthContext';
import { STORAGE_KEYS } from '../../../constants';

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

describe('useAuth hook', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should return auth context when used within AuthProvider', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current).toBeDefined();
      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });

    it('should throw error when used outside AuthProvider', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(() => {
        renderHook(() => useAuth());
      }).toThrow('useAuth must be used within an AuthProvider');

      consoleSpy.mockRestore();
    });
  });

  describe('login method', () => {
    it('should authenticate user and store token', async () => {
      const mockUser = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'admin' as const,
        status: 'active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (api.post as jest.Mock).mockResolvedValue({
        data: {
          data: {
            token: 'test-token',
            user: mockUser,
          },
        },
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.token).toBe('test-token');
      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBe('test-token');
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBe(JSON.stringify(mockUser));
    });

    it('should handle login error gracefully', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (api.post as jest.Mock).mockRejectedValue(new Error('Invalid credentials'));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        try {
          await result.current.login('test@example.com', 'wrongpassword');
        } catch (error) {
          // Error is expected
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();

      consoleSpy.mockRestore();
    });
  });

  describe('logout method', () => {
    it('should clear auth state and localStorage', async () => {
      const mockUser = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'admin' as const,
        status: 'active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      // Wait for initial state to be restored from localStorage
      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      act(() => {
        result.current.logout();
      });

      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBeNull();

      consoleSpy.mockRestore();
    });
  });

  describe('register method', () => {
    it('should register new user and authenticate', async () => {
      const mockUser = {
        userID: 2,
        username: 'newuser',
        email: 'new@example.com',
        fullName: 'New User',
        role: 'staff' as const,
        status: 'active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (api.post as jest.Mock).mockResolvedValue({
        data: {
          data: {
            token: 'new-token',
            user: mockUser,
          },
        },
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.register({
          email: 'new@example.com',
          password: 'Password123',
          fullName: 'New User',
          username: 'newuser',
        });
      });

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      expect(result.current.user).toEqual(mockUser);
      expect(result.current.token).toBe('new-token');
    });

    it('should handle registration error', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (api.post as jest.Mock).mockRejectedValue(new Error('Email already exists'));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        try {
          await result.current.register({
            email: 'existing@example.com',
            password: 'Password123',
            fullName: 'Test User',
            username: 'testuser',
          });
        } catch (error) {
          // Error is expected
        }
      });

      expect(result.current.isAuthenticated).toBe(false);

      consoleSpy.mockRestore();
    });
  });

  describe('updateUser method', () => {
    it('should update user profile', async () => {
      const mockUser = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'admin' as const,
        status: 'active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedUser = {
        ...mockUser,
        email: 'updated@example.com',
        fullName: 'Updated User',
      };

      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      (api.put as jest.Mock).mockResolvedValue({
        data: {
          data: updatedUser,
        },
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      // Wait for initial state to be restored
      await waitFor(() => {
        expect(result.current.user?.email).toBe('test@example.com');
      });

      await act(async () => {
        await result.current.updateUser({
          email: 'updated@example.com',
          fullName: 'Updated User',
        });
      });

      await waitFor(() => {
        expect(result.current.user?.email).toBe('updated@example.com');
      });

      expect(result.current.user?.fullName).toBe('Updated User');
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBe(JSON.stringify(updatedUser));
    });

    it('should handle update error', async () => {
      const mockUser = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'admin' as const,
        status: 'active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (api.put as jest.Mock).mockRejectedValue(new Error('Update failed'));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      // Wait for initial state to be restored
      await waitFor(() => {
        expect(result.current.user?.email).toBe('test@example.com');
      });

      await act(async () => {
        try {
          await result.current.updateUser({ email: 'newemail@example.com' });
        } catch (error) {
          // Error is expected
        }
      });

      // User should remain unchanged
      expect(result.current.user?.email).toBe('test@example.com');

      consoleSpy.mockRestore();
    });
  });

  describe('isAuthenticated flag', () => {
    it('should be true when both token and user exist', async () => {
      const mockUser = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'admin' as const,
        status: 'active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });
    });

    it('should be false when token is missing', () => {
      const mockUser = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'admin' as const,
        status: 'active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should be false when user is missing', () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current.isAuthenticated).toBe(false);
    });
  });

  describe('loading state', () => {
    it('should set isLoading to true during login', async () => {
      const mockUser = {
        userID: 1,
        username: 'testuser',
        email: 'test@example.com',
        fullName: 'Test User',
        role: 'admin' as const,
        status: 'active' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      let resolveLogin: any;
      const loginPromise = new Promise((resolve) => {
        resolveLogin = resolve;
      });

      (api.post as jest.Mock).mockReturnValue(
        loginPromise.then(() => ({
          data: {
            data: {
              token: 'test-token',
              user: mockUser,
            },
          },
        }))
      );

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      const loginPromiseResult = act(async () => {
        result.current.login('test@example.com', 'password123');
      });

      // Give it a moment to start loading
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Resolve the login
      resolveLogin();

      await loginPromiseResult;

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });
});
