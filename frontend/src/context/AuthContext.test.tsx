import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { STORAGE_KEYS } from '../constants';

// Mock the axios instance BEFORE importing AuthContext
jest.mock('../services/axiosInstance', () => ({
  api: {
    post: jest.fn(),
    put: jest.fn(),
    get: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  },
}));

import { AuthProvider, useAuth } from './AuthContext';

import { api } from '../services/axiosInstance';

// Test component that uses the auth context
const TestComponent = () => {
  const { user, token, isAuthenticated, isLoading, login, logout, register, updateUser } =
    useAuth();

  return (
    <div>
      <div data-testid="loading">{isLoading ? 'loading' : 'ready'}</div>
      <div data-testid="authenticated">{isAuthenticated ? 'authenticated' : 'not-authenticated'}</div>
      <div data-testid="user">{user ? user.email : 'no-user'}</div>
      <div data-testid="token">{token ? 'has-token' : 'no-token'}</div>
      <button onClick={() => login('test@example.com', 'password123')}>Login</button>
      <button onClick={() => logout()}>Logout</button>
      <button onClick={() => register({ email: 'new@example.com', password: 'password123', fullName: 'Test User', username: 'testuser' })}>Register</button>
      <button onClick={() => updateUser({ email: 'updated@example.com' })}>Update</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    jest.clearAllMocks();
    // Reset window.location.href
    (window.location as any).href = '';
  });

  describe('AuthProvider initialization', () => {
    it('should initialize with loading state', () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('loading')).toHaveTextContent('ready');
      expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
      expect(screen.getByTestId('user')).toHaveTextContent('no-user');
      expect(screen.getByTestId('token')).toHaveTextContent('no-token');
    });

    it('should restore auth state from localStorage', () => {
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

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
      expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');
      expect(screen.getByTestId('token')).toHaveTextContent('has-token');
    });

    it('should handle corrupted localStorage data gracefully', () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token');
      localStorage.setItem(STORAGE_KEYS.USER, 'invalid-json');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to restore auth state:',
        expect.any(Error)
      );
      expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');

      consoleSpy.mockRestore();
    });
  });

  describe('login', () => {
    it('should successfully login user', async () => {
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

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const loginButton = screen.getByText('Login');

      await act(async () => {
        loginButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
      });

      expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');
      expect(screen.getByTestId('token')).toHaveTextContent('has-token');
      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBe('test-token');
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBe(JSON.stringify(mockUser));
    });

    it('should handle login error', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (api.post as jest.Mock).mockImplementation(() =>
        Promise.reject(new Error('Invalid credentials'))
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const loginButton = screen.getByText('Login');

      await act(async () => {
        loginButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
      });

      consoleSpy.mockRestore();
    });
  });

  describe('logout', () => {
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

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');

      const logoutButton = screen.getByText('Logout');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await act(async () => {
        logoutButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
      });

      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBeNull();

      consoleSpy.mockRestore();
    });
  });

  describe('register', () => {
    it('should successfully register new user', async () => {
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

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const registerButton = screen.getByText('Register');

      await act(async () => {
        registerButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
      });

      expect(screen.getByTestId('user')).toHaveTextContent('new@example.com');
      expect(localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN)).toBe('new-token');
    });

    it('should handle registration error', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      (api.post as jest.Mock).mockImplementation(() =>
        Promise.reject(new Error('Email already exists'))
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const registerButton = screen.getByText('Register');

      await act(async () => {
        registerButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
      });

      consoleSpy.mockRestore();
    });
  });

  describe('updateUser', () => {
    it('should successfully update user profile', async () => {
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
      };

      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token');
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));

      (api.put as jest.Mock).mockResolvedValue({
        data: {
          data: updatedUser,
        },
      });

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');

      const updateButton = screen.getByText('Update');

      await act(async () => {
        updateButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('updated@example.com');
      });

      expect(localStorage.getItem(STORAGE_KEYS.USER)).toBe(
        JSON.stringify(updatedUser)
      );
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
      (api.put as jest.Mock).mockImplementation(() =>
        Promise.reject(new Error('Update failed'))
      );

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const updateButton = screen.getByText('Update');

      await act(async () => {
        updateButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('user')).toHaveTextContent('test@example.com');
      });

      consoleSpy.mockRestore();
    });
  });

  describe('useAuth hook', () => {
    it('should throw error when used outside AuthProvider', () => {
      const TestComponentWithoutProvider = () => {
        useAuth();
        return null;
      };

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(() => {
        render(<TestComponentWithoutProvider />);
      }).toThrow('useAuth must be used within an AuthProvider');

      consoleSpy.mockRestore();
    });

    it('should provide all auth methods', () => {
      const TestComponentWithMethods = () => {
        const { login, logout, register, updateUser } = useAuth();

        return (
          <div>
            <div data-testid="has-login">{typeof login === 'function' ? 'yes' : 'no'}</div>
            <div data-testid="has-logout">{typeof logout === 'function' ? 'yes' : 'no'}</div>
            <div data-testid="has-register">{typeof register === 'function' ? 'yes' : 'no'}</div>
            <div data-testid="has-update">{typeof updateUser === 'function' ? 'yes' : 'no'}</div>
          </div>
        );
      };

      render(
        <AuthProvider>
          <TestComponentWithMethods />
        </AuthProvider>
      );

      expect(screen.getByTestId('has-login')).toHaveTextContent('yes');
      expect(screen.getByTestId('has-logout')).toHaveTextContent('yes');
      expect(screen.getByTestId('has-register')).toHaveTextContent('yes');
      expect(screen.getByTestId('has-update')).toHaveTextContent('yes');
    });
  });

  describe('isAuthenticated flag', () => {
    it('should be true when both token and user exist', () => {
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

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('authenticated')).toHaveTextContent('authenticated');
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

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
    });

    it('should be false when user is missing', () => {
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'test-token');

      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      expect(screen.getByTestId('authenticated')).toHaveTextContent('not-authenticated');
    });
  });
});
