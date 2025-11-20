import React, { createContext, useState, useContext, useEffect } from 'react';
import { login as loginApi, register as registerApi, getCurrentUser as getCurrentUserApi, logout as logoutApi } from '../services/api';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, inviteCode: string) => Promise<{ success: boolean; error?: string }>;
  acceptInvite: (inviteCode: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void> | void;
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string; data?: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await loginApi(email, password);
      const { token, user } = response.data;
      if (!token || !user) {
        console.error('Invalid response structure:', response.data);
        return { success: false, error: 'Invalid server response' };
      }
      localStorage.setItem('hjm_auth_token', token);
      localStorage.setItem('hjm_user', JSON.stringify(user));
      setUser(user);
      return { success: true };
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Login failed';
      const errorDetails = {
        status: err.response?.status,
        statusText: err.response?.statusText,
        error: errorMessage,
        responseData: err.response?.data,
        message: err.message,
        code: err.code,
        requestUrl: err.config?.url,
        requestBaseURL: err.config?.baseURL
      };
      console.error('[Auth] Login error:', JSON.stringify(errorDetails, null, 2));
      console.error('[Auth] Backend response was:', err.response?.data);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, inviteCode: string) => {
    setIsLoading(true);
    try {
      const response = await registerApi(name, email, password, inviteCode);
      // Do not auto-login after registration. Require explicit login flow.
      // The API may return a token, but we ignore it here so users are redirected
      // to the login screen and must sign in manually.
      // const { token, user } = response.data;
      // localStorage.setItem('hjm_auth_token', token);
      // localStorage.setItem('hjm_user', JSON.stringify(user));
      // setUser(user);
      return { success: true };
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Registration failed';
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const acceptInvite = async (inviteCode: string, email: string, password: string) => {
    setIsLoading(true);
    try {
      // Derive a display name from the email if not provided
      const localPart = email.split('@')[0] || email;
      const name = localPart;
      // Register but do not auto-login. Redirect to login screen instead.
      await registerApi(name, email, password, inviteCode);
      return { success: true };
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to accept invite';
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch (e) {
      // ignore
    } finally {
      localStorage.removeItem('hjm_auth_token');
      localStorage.removeItem('hjm_user');
      setUser(null);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const api = await import('../services/api');
      const response = await api.forgotPassword(email);
      return { success: true, data: response.data };
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Failed to process request';
      return { success: false, error: errorMessage };
    }
  };

  // Check auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('hjm_auth_token');
      const storedUser = localStorage.getItem('hjm_user');
      if (token && storedUser) {
        try {
          const response = await getCurrentUserApi();
          setUser(response.data);
        } catch (e) {
          localStorage.removeItem('hjm_auth_token');
          localStorage.removeItem('hjm_user');
          setUser(null);
        }
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout, resetPassword, acceptInvite }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
