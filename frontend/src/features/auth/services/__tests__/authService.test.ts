import { authService } from '../authService';
import * as apiClient from '../../../../shared/services/apiClient';
import { logger } from '../../../../shared/services/logger';
import { errorHandler } from '../../../../shared/services/errorHandler';
import { LOCAL_STORAGE_KEYS } from '../../../../shared/utils/constants';
import { User, LoginResponse } from '../../../../shared/types';

// Mock dependencies
jest.mock('../../../../shared/services/apiClient');
jest.mock('../../../../shared/services/logger');
jest.mock('../../../../shared/services/errorHandler');

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('AuthService', () => {
  const mockUser: User = {
    userID: 1,
    username: 'testuser',
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'staff',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockLoginResponse: LoginResponse = {
    token: 'mock_jwt_token',
    refreshToken: 'mock_refresh_token',
    user: mockUser,
    expiresIn: 3600,
  };

  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should successfully login user with valid credentials', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      const result = await authService.login('test@example.com', 'password123');

      expect(result).toEqual(mockLoginResponse);
      expect(apiClient.api.post).toHaveBeenCalledWith(
        '/auth/login',
        { email: 'test@example.com', password: 'password123' }
      );
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBe('mock_jwt_token');
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN)).toBe('mock_refresh_token');
      expect(logger.info).toHaveBeenCalled();
    });

    it('should store user data in localStorage after login', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      await authService.login('test@example.com', 'password123');

      const storedUser = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.USER_DATA) || '{}');
      expect(storedUser.userID).toBe(mockUser.userID);
      expect(storedUser.email).toBe(mockUser.email);
    });

    it('should throw error on login failure', async () => {
      const mockError = new Error('Invalid credentials');
      (apiClient.api.post as jest.Mock).mockRejectedValue(mockError);
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'Invalid email or password',
      });

      await expect(authService.login('test@example.com', 'wrongpassword')).rejects.toThrow(
        'Invalid email or password'
      );
      expect(logger.error).toHaveBeenCalled();
    });

    it('should log login attempt', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      await authService.login('test@example.com', 'password123');

      expect(logger.info).toHaveBeenCalledWith(
        'Attempting user login',
        expect.objectContaining({ email: 'test@example.com' })
      );
    });
  });

  describe('register', () => {
    it('should successfully register new user', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      const registerData = {
        email: 'newuser@example.com',
        password: 'SecurePass123',
        fullName: 'New User',
        username: 'newuser',
      };

      const result = await authService.register(registerData);

      expect(result).toEqual(mockLoginResponse);
      expect(apiClient.api.post).toHaveBeenCalledWith('/auth/register', registerData);
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBe('mock_jwt_token');
    });

    it('should store tokens and user data after registration', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      const registerData = {
        email: 'newuser@example.com',
        password: 'SecurePass123',
        fullName: 'New User',
        username: 'newuser',
      };

      await authService.register(registerData);

      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBe('mock_jwt_token');
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN)).toBe('mock_refresh_token');
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.USER_DATA)).toBeTruthy();
    });

    it('should throw error on registration failure', async () => {
      const mockError = new Error('Email already exists');
      (apiClient.api.post as jest.Mock).mockRejectedValue(mockError);
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'Email already registered',
      });

      const registerData = {
        email: 'existing@example.com',
        password: 'SecurePass123',
        fullName: 'User',
        username: 'user',
      };

      await expect(authService.register(registerData)).rejects.toThrow('Email already registered');
    });
  });

  describe('logout', () => {
    it('should clear all authentication data on logout', () => {
      // Setup: Store some data
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, 'mock_token');
      localStorage.setItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN, 'mock_refresh');
      localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(mockUser));

      authService.logout();

      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.USER_DATA)).toBeNull();
      expect(logger.info).toHaveBeenCalledWith('User logout successful');
    });

    it('should handle logout errors gracefully', () => {
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, 'mock_token');

      // Should not throw even if there's an error
      expect(() => authService.logout()).not.toThrow();
    });
  });

  describe('forgotPassword', () => {
    it('should send forgot password request', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: {},
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      await authService.forgotPassword('test@example.com');

      expect(apiClient.api.post).toHaveBeenCalledWith(
        '/auth/forgot-password',
        { email: 'test@example.com' }
      );
      expect(logger.info).toHaveBeenCalledWith(
        'Forgot password email sent',
        expect.objectContaining({ email: 'test@example.com' })
      );
    });

    it('should throw error on forgot password failure', async () => {
      const mockError = new Error('Email not found');
      (apiClient.api.post as jest.Mock).mockRejectedValue(mockError);
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'Email not found in system',
      });

      await expect(authService.forgotPassword('nonexistent@example.com')).rejects.toThrow(
        'Email not found in system'
      );
    });
  });

  describe('resetPassword', () => {
    it('should successfully reset password with valid token', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: {},
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      await authService.resetPassword('reset_token_123', 'NewPassword123');

      expect(apiClient.api.post).toHaveBeenCalledWith(
        '/auth/reset-password',
        expect.objectContaining({
          token: 'reset_token_123',
          newPassword: 'NewPassword123',
          confirmPassword: 'NewPassword123',
        })
      );
      expect(logger.info).toHaveBeenCalledWith('Password reset successful');
    });

    it('should throw error on invalid reset token', async () => {
      const mockError = new Error('Invalid or expired token');
      (apiClient.api.post as jest.Mock).mockRejectedValue(mockError);
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'Reset link has expired',
      });

      await expect(authService.resetPassword('invalid_token', 'NewPassword123')).rejects.toThrow(
        'Reset link has expired'
      );
    });
  });

  describe('getCurrentUser', () => {
    it('should fetch current user information', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: mockUser,
        },
      };

      (apiClient.api.get as jest.Mock).mockResolvedValue(mockApiResponse);

      const result = await authService.getCurrentUser();

      expect(result).toEqual(mockUser);
      expect(apiClient.api.get).toHaveBeenCalledWith('/users/me');
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.USER_DATA)).toBeTruthy();
    });

    it('should update stored user data after fetching', async () => {
      const mockApiResponse = {
        data: {
          success: true,
          data: mockUser,
        },
      };

      (apiClient.api.get as jest.Mock).mockResolvedValue(mockApiResponse);

      await authService.getCurrentUser();

      const storedUser = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEYS.USER_DATA) || '{}');
      expect(storedUser.userID).toBe(mockUser.userID);
    });

    it('should throw error if fetch fails', async () => {
      const mockError = new Error('Unauthorized');
      (apiClient.api.get as jest.Mock).mockRejectedValue(mockError);
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'Session expired',
      });

      await expect(authService.getCurrentUser()).rejects.toThrow('Session expired');
    });
  });

  describe('refreshToken', () => {
    it('should successfully refresh token', async () => {
      localStorage.setItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN, 'mock_refresh_token');

      const mockApiResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      const result = await authService.refreshToken();

      expect(result).toEqual(mockLoginResponse);
      expect(apiClient.api.post).toHaveBeenCalledWith(
        '/auth/refresh-token',
        { refreshToken: 'mock_refresh_token' }
      );
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBe('mock_jwt_token');
    });

    it('should clear tokens on refresh failure', async () => {
      localStorage.setItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN, 'mock_refresh_token');
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, 'old_token');

      const mockError = new Error('Invalid refresh token');
      (apiClient.api.post as jest.Mock).mockRejectedValue(mockError);
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'Session expired',
      });

      await expect(authService.refreshToken()).rejects.toThrow('Session expired');

      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN)).toBeNull();
      expect(localStorage.getItem(LOCAL_STORAGE_KEYS.REFRESH_TOKEN)).toBeNull();
    });

    it('should throw error if no refresh token available', async () => {
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'No refresh token available',
      });

      await expect(authService.refreshToken()).rejects.toThrow('No refresh token available');
    });
  });

  describe('verifyToken', () => {
    it('should return true for valid token', async () => {
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, 'valid_token');

      const mockApiResponse = {
        data: {
          success: true,
          data: {},
        },
      };

      (apiClient.api.post as jest.Mock).mockResolvedValue(mockApiResponse);

      const result = await authService.verifyToken();

      expect(result).toBe(true);
      expect(apiClient.api.post).toHaveBeenCalledWith(
        '/auth/verify-token',
        { token: 'valid_token' }
      );
    });

    it('should return false if no token exists', async () => {
      const result = await authService.verifyToken();

      expect(result).toBe(false);
      expect(apiClient.api.post).not.toHaveBeenCalled();
    });

    it('should return false on verification failure', async () => {
      localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, 'invalid_token');

      (apiClient.api.post as jest.Mock).mockRejectedValue(new Error('Invalid token'));

      const result = await authService.verifyToken();

      expect(result).toBe(false);
    });
  });

  describe('Token Management', () => {
    describe('getToken', () => {
      it('should retrieve stored token', () => {
        localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, 'test_token');

        const token = authService.getToken();

        expect(token).toBe('test_token');
      });

      it('should return null if no token stored', () => {
        const token = authService.getToken();

        expect(token).toBeNull();
      });
    });

    describe('getUser', () => {
      it('should retrieve stored user data', () => {
        const userToStore = { ...mockUser };
        localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(userToStore));

        const user = authService.getUser();

        expect(user).toBeDefined();
        expect(user?.userID).toBe(mockUser.userID);
        expect(user?.email).toBe(mockUser.email);
        expect(user?.fullName).toBe(mockUser.fullName);
      });

      it('should return null if no user data stored', () => {
        const user = authService.getUser();

        expect(user).toBeNull();
      });

      it('should handle corrupted user data gracefully', () => {
        localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, 'invalid json');

        const user = authService.getUser();

        expect(user).toBeNull();
        expect(logger.error).toHaveBeenCalled();
      });
    });

    describe('isAuthenticated', () => {
      it('should return true when token and user exist', () => {
        localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, 'test_token');
        localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(mockUser));

        const isAuth = authService.isAuthenticated();

        expect(isAuth).toBe(true);
      });

      it('should return false when token is missing', () => {
        localStorage.setItem(LOCAL_STORAGE_KEYS.USER_DATA, JSON.stringify(mockUser));

        const isAuth = authService.isAuthenticated();

        expect(isAuth).toBe(false);
      });

      it('should return false when user data is missing', () => {
        localStorage.setItem(LOCAL_STORAGE_KEYS.AUTH_TOKEN, 'test_token');

        const isAuth = authService.isAuthenticated();

        expect(isAuth).toBe(false);
      });

      it('should return false when both are missing', () => {
        const isAuth = authService.isAuthenticated();

        expect(isAuth).toBe(false);
      });
    });
  });

  describe('Error Handling', () => {
    it('should log errors with context', async () => {
      const mockError = new Error('API Error');
      (apiClient.api.post as jest.Mock).mockRejectedValue(mockError);
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'An error occurred',
      });

      try {
        await authService.login('test@example.com', 'password');
      } catch (e) {
        // Expected
      }

      expect(logger.error).toHaveBeenCalled();
    });

    it('should handle network errors gracefully', async () => {
      const networkError = new Error('Network error');
      (apiClient.api.post as jest.Mock).mockRejectedValue(networkError);
      (errorHandler.handle as jest.Mock).mockReturnValue({
        userMessage: 'Connection failed',
      });

      await expect(authService.login('test@example.com', 'password')).rejects.toThrow(
        'Connection failed'
      );
    });
  });
});
