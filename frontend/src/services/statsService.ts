import { api } from './axiosInstance';
import { API_ENDPOINTS } from '../constants';

/**
 * Dashboard/Statistics API service module
 */

export const statsService = {
  getDashboardStats: async () => {
    const response = await api.get(API_ENDPOINTS.DASHBOARD_STATS);
    return response.data;
  },

  getUsers: async () => {
    const response = await api.get(API_ENDPOINTS.USERS);
    return response.data;
  },
};
