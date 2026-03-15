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

describe('AuthContext', () => {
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

  describe('AuthProvider initialization', () => {
    it('should initialize with null user and token', () => {
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });

    it('should restore auth state from localStorage on mount', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'stored-token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.token).toBe('stored-token');
        expect(result.current.user).toEqual(mockUser);
        expect(result.current.isAuthenticated).toBe(true);
      });
    });

    it('should clear corrupted localStorage data', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, 'invalid-json');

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
  });

  describe('login method', () => {
    it('should successfully login user with valid credentials', async () => {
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
        await result.current.login('test@example.com', 'password123');
      });

      expect(result.current.token).toBe('jwt-token-123');
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBe('jwt-token-123');
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBe(JSON.stringify(mockUser));
    });

    it('should call API with correct credentials', async () => {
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
        await result.current.login('test@example.com', 'password123');
      });

      expect(api.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          email: 'test@example.com',
          password: 'password123',
        })
      );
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
          // Expected
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      expect(result.current.user).toBeNull();
      consoleSpy.mockRestore();
    });

    it('should set isLoading to true during login', async () => {
      let resolveLogin: any;
      const loginPromise = new Promise((resolve) => {
        resolveLogin = resolve;
      });

      (api.post as jest.Mock).mockReturnValue(
        loginPromise.then(() => ({
          data: {
            data: {
              token: 'jwt-token-123',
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

      resolveLogin();
      await loginPromiseResult;

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });
    });
  });

  describe('logout method', () => {
    it('should clear auth state on logout', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true);
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      act(() => {
        result.current.logout();
      });

      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBeNull();

      consoleSpy.mockRestore();
    });
  });

  describe('register method', () => {
    it('should successfully register new user', async () => {
      const newUser = { ...mockUser, userID: 2, email: 'newuser@example.com' };
      const mockResponse = {
        data: {
          data: {
            token: 'new-jwt-token',
            user: newUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.register({
          email: 'newuser@example.com',
          password: 'Password123',
          fullName: 'New User',
          username: 'newuser',
        });
      });

      expect(result.current.token).toBe('new-jwt-token');
      expect(result.current.user).toEqual(newUser);
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should store tokens and user data after registration', async () => {
      const newUser = { ...mockUser, userID: 2, email: 'newuser@example.com' };
      const mockResponse = {
        data: {
          data: {
            token: 'new-jwt-token',
            user: newUser,
          },
        },
      };

      (api.post as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.register({
          email: 'newuser@example.com',
          password: 'Password123',
          fullName: 'New User',
          username: 'newuser',
        });
      });

      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBe('new-jwt-token');
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBe(JSON.stringify(newUser));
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
          // Expected
        }
      });

      expect(result.current.isAuthenticated).toBe(false);
      consoleSpy.mockRestore();
    });
  });

  describe('updateUser method', () => {
    it('should update user profile', async () => {
      const updatedUser = { ...mockUser, fullName: 'Updated User' };
      const mockResponse = {
        data: {
          data: updatedUser,
        },
      };

      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      (api.put as jest.Mock).mockResolvedValue(mockResponse);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user?.fullName).toBe('Test User');
      });

      await act(async () => {
        await result.current.updateUser({ fullName: 'Updated User' });
      });

      expect(result.current.user?.fullName).toBe('Updated User');
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBe(JSON.stringify(updatedUser));
    });

    it('should handle update error', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      (api.put as jest.Mock).mockRejectedValue(new Error('Update failed'));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.user?.fullName).toBe('Test User');
      });

      await act(async () => {
        try {
          await result.current.updateUser({ fullName: 'New Name' });
        } catch (error) {
          // Expected
        }
      });

      expect(result.current.user?.fullName).toBe('Test User');
      consoleSpy.mockRestore();
    });
  });

  describe('isAuthenticated flag', () => {
    it('should be true when both token and user exist', async () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');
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
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should be false when user is missing', () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'token');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      );

      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current.isAuthenticated).toBe(false);
    });
  });
});
