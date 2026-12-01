import axios from 'axios'

/**
 * Centralized API instance configuration
 */
const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL

  if (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1')) {
    return '/api'
  }
  if (envUrl) {
    return `${envUrl}/api`
  }

  return '/api'
}

export const api = axios.create({
  baseURL: getApiBaseUrl(),
})

// Add JWT token to all requests
api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem('hjm_auth_token') ||
      localStorage.getItem('auth_token')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Handle 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const errText = String(
      error.response?.data?.error || error.response?.data?.message || '',
    ).toLowerCase()
    const isAuthExpired =
      status === 401 || (status === 403 && errText.includes('expired'))

    if (isAuthExpired) {
      const url = error.config?.url || ''
      if (
        !url.includes('/auth/login') &&
        !url.includes('/auth/register') &&
        !url.includes('/auth/forgot-password')
      ) {
        localStorage.removeItem('hjm_auth_token')
        localStorage.removeItem('hjm_user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  },
)

export default api
