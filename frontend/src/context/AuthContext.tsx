import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react'
import { api } from '../services/axiosInstance'
import { API_ENDPOINTS, STORAGE_KEYS } from '../constants'
import { User, LoginCredentials, RegisterPayload, UpdateUserPayload } from '../types'
import { tokenManager } from '../shared/services/tokenManager'

export interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; user?: User }>
  logout: () => void
  register: (
    dataOrName: RegisterPayload | string,
    email?: string,
    password?: string,
    inviteCode?: string,
  ) => Promise<{ success: boolean; error?: string }>
  updateUser: (data: UpdateUserPayload) => Promise<void>
  resetPassword: (email: string) => Promise<{ success: boolean; error?: string; data?: any }>
  adminRegister: (email: string, name: string) => Promise<string>
  acceptInvite: (inviteCode: string, emailOrPassword?: string, password?: string) => Promise<void>
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const authEpochRef = useRef(0)

  /**
   * Initialize auth state from localStorage on mount
   * Restores user session if token exists
   */
  useEffect(() => {
    try {
      tokenManager.restoreFromStorage()

      const storedToken =
        tokenManager.getToken() ||
        localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN) ||
        localStorage.getItem('auth_token')
      const storedUser = localStorage.getItem(STORAGE_KEYS.USER)

      if (storedUser) {
        const parsedUser = JSON.parse(storedUser)
        if (storedToken) {
          setToken(storedToken)
          setUser(parsedUser)
        }
      }
    } catch (error) {
      console.error('Failed to restore auth state:', error)
      tokenManager.clearAllTokens()
      try {
        localStorage.removeItem(STORAGE_KEYS.USER)
      } catch {
        // Ignore storage errors during cleanup
      }
      setToken(null)
      setUser(null)
    }

    setIsLoading(false)
  }, [])

  /**
   * Authenticate user with email and password
   * Stores token and user data in state and localStorage
   */
  const login = useCallback(
    async (email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> => {
      const epoch = authEpochRef.current
      setIsLoading(true)
      try {
        const credentials: LoginCredentials = { email, password }
        const response = await api.post(API_ENDPOINTS.LOGIN, credentials)
        if (epoch !== authEpochRef.current) {
          return { success: false, error: 'Login cancelled' }
        }

        const responseData = response.data?.data || response.data
        const newToken = responseData?.token
        const newUser = responseData?.user

        if (newToken) {
          tokenManager.storeToken(newToken)
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, newToken)
          setToken(newToken)
        }

        if (newUser) {
          setUser(newUser)
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser))
        }
        return { success: true, user: newUser }
      } catch (err: any) {
        const errorMsg =
          err.response?.data?.error?.message ||
          err.response?.data?.message ||
          err.message ||
          'Login failed'
        return { success: false, error: errorMsg }
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  /**
   * Clear authentication and redirect to login
   * Removes token and user from state and localStorage
   */
  const logout = useCallback(() => {
    authEpochRef.current += 1
    setUser(null)
    setToken(null)

    // Clear all tokens using tokenManager
    tokenManager.clearAllTokens()

    // Clear user data
    try {
      localStorage.removeItem(STORAGE_KEYS.USER)
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    } catch {
      // Ignore storage removal errors
    }

    // Redirect to login page
    window.location.href = '/login'
  }, [])

  /**
   * Register new user account
   * Supports both single object payload or individual parameters
   */
  const register = useCallback(
    async (
      dataOrName: RegisterPayload | string,
      email?: string,
      password?: string,
      inviteCode?: string,
    ): Promise<{ success: boolean; error?: string }> => {
      setIsLoading(true)
      try {
        let payload: RegisterPayload
        if (typeof dataOrName === 'string') {
          payload = {
            fullName: dataOrName,
            username: email ? email.split('@')[0] : dataOrName,
            email: email || '',
            password: password || '',
            invitationCode: inviteCode,
          }
        } else {
          payload = dataOrName
        }

        const response = await api.post(API_ENDPOINTS.REGISTER, payload)
        const responseData = response.data?.data || response.data
        const newToken = responseData?.token
        const newUser = responseData?.user

        if (newToken) {
          tokenManager.storeToken(newToken)
          localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, newToken)
          setToken(newToken)
        }

        if (newUser) {
          setUser(newUser)
          localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser))
        }
        return { success: true }
      } catch (err: any) {
        const errorMsg = err.response?.data?.message || err.message || 'Registration failed'
        return { success: false, error: errorMsg }
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  /**
   * Update user profile information
   * Updates user data in state and localStorage
   */
  const updateUser = useCallback(async (data: UpdateUserPayload) => {
    setIsLoading(true)
    try {
      const response = await api.put(API_ENDPOINTS.ME, data)

      const updatedUser = response.data?.data || response.data

      // Update user in state
      setUser(updatedUser)

      // Update in localStorage
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser))
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Reset password request
   */
  const resetPassword = useCallback(
    async (email: string): Promise<{ success: boolean; error?: string; data?: any }> => {
      try {
        const response = await api.post(API_ENDPOINTS.FORGOT_PASSWORD, { email })
        return { success: true, data: response.data }
      } catch (err: any) {
        const errorMsg = err.response?.data?.message || err.message || 'Failed to process request'
        return { success: false, error: errorMsg }
      }
    },
    [],
  )

  /**
   * Admin generate invitation
   */
  const adminRegister = useCallback(async (email: string, name: string): Promise<string> => {
    const response = await api.post('/invitations', { email, name, role: 'staff' })
    const data = response.data?.data || response.data
    return data?.code || data?.invitationCode || ''
  }, [])

  /**
   * Accept invite
   */
  const acceptInvite = useCallback(
    async (inviteCode: string, emailOrPassword?: string, password?: string) => {
      const pwd = password || emailOrPassword
      const eml = password ? emailOrPassword : user?.email
      await api.post('/invitations/accept', { code: inviteCode, email: eml, password: pwd })
    },
    [user],
  )

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    login,
    logout,
    register,
    updateUser,
    resetPassword,
    adminRegister,
    acceptInvite,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * Hook to access authentication context
 * Must be used within AuthProvider
 */
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
