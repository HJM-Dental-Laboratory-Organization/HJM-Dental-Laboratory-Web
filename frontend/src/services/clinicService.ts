import { api } from './axiosInstance';
import { API_ENDPOINTS } from '../constants';
import { Clinic } from '../types/api';

/**
 * Clinics API service module
 */

export const clinicService = {
  getAll: async () => {
    const response = await api.get(API_ENDPOINTS.CLINICS);
    return response.data;
  },

  create: async (clinic: { clinicName: string; clinicAddress?: string | null }) => {
    const response = await api.post(API_ENDPOINTS.CLINICS, clinic);
    return response.data;
  },

  update: async (id: number, clinic: { clinicName: string; clinicAddress?: string | null }) => {
    const response = await api.put(`${API_ENDPOINTS.CLINICS}/${id}`, clinic);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`${API_ENDPOINTS.CLINICS}/${id}`);
    return response.data;
  },
};
