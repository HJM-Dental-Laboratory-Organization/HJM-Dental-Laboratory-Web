import { api } from './axiosInstance';
import { API_ENDPOINTS } from '../constants';

/**
 * Authentication API service module
 */

export const authService = {
  login: (email: string, password: string) => {
    return api.post(API_ENDPOINTS.LOGIN, { email, password });
  },

  register: (name: string, email: string, password: string, inviteCode: string) => {
    return api.post(API_ENDPOINTS.REGISTER, { name, email, password, inviteCode });
  },

  logout: () => {
    return api.post(API_ENDPOINTS.LOGOUT);
  },

  getCurrentUser: () => {
    return api.get(API_ENDPOINTS.ME);
  },

  forgotPassword: (email: string) => {
    return api.post(API_ENDPOINTS.FORGOT_PASSWORD, { email });
  },

  resetPassword: (token: string, password: string) => {
    return api.post(API_ENDPOINTS.RESET_PASSWORD, { token, password });
  },

  validateResetToken: (token: string, email: string) => {
    return api.post(API_ENDPOINTS.VALIDATE_RESET, { token, email });
  },
};
