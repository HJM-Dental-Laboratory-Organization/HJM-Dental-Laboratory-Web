import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { api } from '../services/axiosInstance';
import { API_ENDPOINTS, STORAGE_KEYS } from '../constants';
import { User, LoginCredentials, RegisterPayload, UpdateUserPayload } from '../types';
import { tokenManager } from '../shared/services/tokenManager';

export interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (data: RegisterPayload) => Promise<void>;
  updateUser: (data: UpdateUserPayload) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Initialize auth state from localStorage on mount
   * Restores user session if token exists
   */
  useEffect(() => {
    // Restore tokens from storage to memory
    tokenManager.restoreFromStorage();
    
    const storedToken = tokenManager.getToken();
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to restore auth state:', error);
        tokenManager.clearAllTokens();
        localStorage.removeItem(STORAGE_KEYS.USER);
        setToken(null);
        setUser(null);
      }
    }

    setIsLoading(false);
  }, []);

  /**
   * Authenticate user with email and password
   * Stores token and user data in state and localStorage
   */
  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const credentials: LoginCredentials = { email, password };
      const response = await api.post(API_ENDPOINTS.LOGIN, credentials);
      
      const { token: newToken, user: newUser } = response.data.data;

      // Store token using tokenManager (both localStorage and memory)
      tokenManager.storeToken(newToken);
      
      // Store user in state and localStorage
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Clear authentication and redirect to login
   * Removes token and user from state and localStorage
   */
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    
    // Clear all tokens using tokenManager
    tokenManager.clearAllTokens();
    
    // Clear user data
    localStorage.removeItem(STORAGE_KEYS.USER);
    
    // Redirect to login page
    window.location.href = '/login';
  }, []);

  /**
   * Register new user account
   * Automatically logs in user after successful registration
   */
  const register = useCallback(async (data: RegisterPayload) => {
    setIsLoading(true);
    try {
      const response = await api.post(API_ENDPOINTS.REGISTER, data);
      
      const { token: newToken, user: newUser } = response.data.data;

      // Store token using tokenManager (both localStorage and memory)
      tokenManager.storeToken(newToken);
      
      // Store user in state and localStorage
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Update user profile information
   * Updates user data in state and localStorage
   */
  const updateUser = useCallback(async (data: UpdateUserPayload) => {
    setIsLoading(true);
    try {
      const response = await api.put(API_ENDPOINTS.ME, data);
      
      const updatedUser = response.data.data;

      // Update user in state
      setUser(updatedUser);

      // Update in localStorage
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    login,
    logout,
    register,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to access authentication context
 * Must be used within AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
