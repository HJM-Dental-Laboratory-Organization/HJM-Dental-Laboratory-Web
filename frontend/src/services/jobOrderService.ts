import { api } from './axiosInstance'
import { API_ENDPOINTS } from '../constants'
import { JobOrder } from '../types/api'
import { makeIdempotencyKey } from '../shared/utils/apiHelpers'
import { cachedFetch, invalidateCache } from '../shared/utils/queryCache'

const JOB_ORDER_CACHE_PREFIX = 'jobOrders:'

/**
 * Job Orders API service module
 */

export const jobOrderService = {
  getAll: async () => {
    return cachedFetch(`${JOB_ORDER_CACHE_PREFIX}all`, async () => {
      const response = await api.get(API_ENDPOINTS.JOB_ORDERS)
      return response.data
    })
  },

  getRecent: async (limit: number = 5) => {
    return cachedFetch(`${JOB_ORDER_CACHE_PREFIX}recent:${limit}`, async () => {
      const response = await api.get(`${API_ENDPOINTS.JOB_ORDERS_RECENT}?limit=${limit}`)
      return response.data
    })
  },

  create: async (jobOrder: Partial<JobOrder>, idempotencyKey = makeIdempotencyKey()) => {
    const response = await api.post(API_ENDPOINTS.JOB_ORDERS, jobOrder, {
      headers: { 'Idempotency-Key': idempotencyKey },
    })
    invalidateCache(JOB_ORDER_CACHE_PREFIX)
    return response.data
  },

  update: async (id: number, jobOrder: Partial<JobOrder>) => {
    const response = await api.put(`${API_ENDPOINTS.JOB_ORDERS}/${id}`, jobOrder)
    invalidateCache(JOB_ORDER_CACHE_PREFIX)
    return response.data
  },

  delete: async (id: number) => {
    const response = await api.delete(`${API_ENDPOINTS.JOB_ORDERS}/${id}`)
    invalidateCache(JOB_ORDER_CACHE_PREFIX)
    return response.data
  },
}
