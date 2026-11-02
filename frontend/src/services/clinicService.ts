import { api } from './axiosInstance'
import { API_ENDPOINTS } from '../constants'
import { Clinic } from '../types/api'

/**
 * Clinics API service module
 */

export const clinicService = {
  getAll: async () => {
    const response = await api.get(API_ENDPOINTS.CLINICS)
    return response.data
  },

  create: async (clinic: {
    clinicName?: string
    name?: string
    clinicAddress?: string | null
    address?: string | null
  }) => {
    const payload = {
      clinicName: clinic.clinicName || clinic.name || '',
      clinicAddress: clinic.clinicAddress !== undefined ? clinic.clinicAddress : clinic.address,
    }
    const response = await api.post(API_ENDPOINTS.CLINICS, payload)
    return response.data
  },

  update: async (
    id: number,
    clinic: {
      clinicName?: string
      name?: string
      clinicAddress?: string | null
      address?: string | null
    },
  ) => {
    const payload = {
      clinicName: clinic.clinicName || clinic.name || '',
      clinicAddress: clinic.clinicAddress !== undefined ? clinic.clinicAddress : clinic.address,
    }
    const response = await api.put(`${API_ENDPOINTS.CLINICS}/${id}`, payload)
    return response.data
  },

  delete: async (id: number) => {
    const response = await api.delete(`${API_ENDPOINTS.CLINICS}/${id}`)
    return response.data
  },
}
