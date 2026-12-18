import { api } from './axiosInstance'
import { API_ENDPOINTS } from '../constants'
import { JobOrder } from '../types/api'
import { makeIdempotencyKey } from '../shared/utils/apiHelpers'

/**
 * Job Orders API service module
 */

export const jobOrderService = {
  getAll: async () => {
    const response = await api.get(API_ENDPOINTS.JOB_ORDERS)
    return response.data
  },

  getRecent: async (limit: number = 5) => {
    const response = await api.get(`${API_ENDPOINTS.JOB_ORDERS_RECENT}?limit=${limit}`)
    return response.data
  },

  create: async (jobOrder: Partial<JobOrder>, idempotencyKey = makeIdempotencyKey()) => {
    const response = await api.post(API_ENDPOINTS.JOB_ORDERS, jobOrder, {
      headers: { 'Idempotency-Key': idempotencyKey },
    })
    return response.data
  },

  update: async (id: number, jobOrder: Partial<JobOrder>) => {
    const response = await api.put(`${API_ENDPOINTS.JOB_ORDERS}/${id}`, jobOrder)
    return response.data
  },

  delete: async (id: number) => {
    const response = await api.delete(`${API_ENDPOINTS.JOB_ORDERS}/${id}`)
    return response.data
  },
}
