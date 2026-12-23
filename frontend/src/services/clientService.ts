import { api } from './axiosInstance'
import { API_ENDPOINTS } from '../constants'
import { Client } from '../types/api'
import { cachedFetch, invalidateCache } from '../shared/utils/queryCache'

const CLIENT_CACHE_PREFIX = 'clients:'

/**
 * Clients API service module
 */

export const clientService = {
  getAll: async () => {
    return cachedFetch(`${CLIENT_CACHE_PREFIX}all`, async () => {
      const response = await api.get(API_ENDPOINTS.CLIENTS)
      return response.data
    })
  },

  create: async (client: Pick<Client, 'clientName' | 'contactInfo'>) => {
    const response = await api.post(API_ENDPOINTS.CLIENTS, client)
    invalidateCache(CLIENT_CACHE_PREFIX)
    return response.data
  },

  update: async (id: number, client: Partial<Client>) => {
    const response = await api.put(`${API_ENDPOINTS.CLIENTS}/${id}`, client)
    invalidateCache(CLIENT_CACHE_PREFIX)
    return response.data
  },

  delete: async (id: number) => {
    const response = await api.delete(`${API_ENDPOINTS.CLIENTS}/${id}`)
    invalidateCache(CLIENT_CACHE_PREFIX)
    return response.data
  },
}
