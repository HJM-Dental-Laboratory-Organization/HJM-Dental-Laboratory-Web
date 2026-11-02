import { api } from '../../../shared/services/apiClient'
import { logger } from '../../../shared/services/logger'
import { errorHandler } from '../../../shared/services/errorHandler'
import { API_ENDPOINTS, LOCAL_STORAGE_KEYS } from '../../../shared/utils/constants'
import {
  ApiResponse,
  LoginCredentials,
  LoginResponse,
  RegisterPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  User,
} from '../../../shared/types'

/**
 * Authentication Service
 * Handles all authentication-related API calls and token management
 *
 * Features:
 * - User login with email and password
 * - User registration with invitation code
 * - User logout with token cleanup
 * - Password reset flow (forgot password + reset password)
 * - Get current user information
 * - Token refresh (optional)
 * - Token management (store, retrieve, clear)
 */
class AuthService {
  private tokenKey = LOCAL_STORAGE_KEYS.AUTH_TOKEN
  private refreshTokenKey = LOCAL_STORAGE_KEYS.REFRESH_TOKEN
  private userKey = LOCAL_STORAGE_KEYS.USER_DATA

  /**
   * Login user with email and password
   *
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Promise<LoginResponse>} Login response with token and user data
   * @throws {Error} If login fails
   *
   * @example
   * const response = await authService.login('user@example.com', 'password123');
   * // Returns: { token: 'jwt_token', user: { userID: 1, email: '...', ... } }
   */
  async login(email: string, password: string): Promise<LoginResponse> {
    try {
      logger.info('Attempting user login', { email })

      const credentials: LoginCredentials = { email, password }
      const response = await api.post<ApiResponse<LoginResponse>>(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials,
      )

      const loginData = response.data.data
      if (!loginData) throw new Error('No data received from login')

      // Store token and user data
      this.storeToken(loginData.token)
      if (loginData.refreshToken) {
        this.storeRefreshToken(loginData.refreshToken)
      }
      this.storeUser(loginData.user)

      logger.info('User login successful', { userID: loginData.user.userID })

      return loginData
    } catch (error) {
      logger.error('Login failed', error, { email })
      const errorResponse = errorHandler.handle(error)
      throw new Error(errorResponse.userMessage)
    }
  }

  /**
   * Register new user with invitation code
   *
   * @param {RegisterPayload} data - Registration data including email, password, fullName, username
   * @returns {Promise<LoginResponse>} Login response with token and user data
   * @throws {Error} If registration fails
   *
   * @example
   * const response = await authService.register({
   *   email: 'newuser@example.com',
   *   password: 'SecurePass123',
   *   fullName: 'John Doe',
   *   username: 'johndoe'
   * });
   */
  async register(data: RegisterPayload): Promise<LoginResponse> {
    try {
      logger.info('Attempting user registration', { email: data.email })

      const response = await api.post<ApiResponse<LoginResponse>>(API_ENDPOINTS.AUTH.REGISTER, data)

      const loginData = response.data.data
      if (!loginData) throw new Error('No data received from registration')

      // Store token and user data
      this.storeToken(loginData.token)
      if (loginData.refreshToken) {
        this.storeRefreshToken(loginData.refreshToken)
      }
      this.storeUser(loginData.user)

      logger.info('User registration successful', { userID: loginData.user.userID })

      return loginData
    } catch (error) {
      logger.error('Registration failed', error, { email: data.email })
      const errorResponse = errorHandler.handle(error)
      throw new Error(errorResponse.userMessage)
    }
  }

  /**
   * Logout user and clear authentication data
   *
   * Clears:
   * - JWT token from localStorage
   * - Refresh token from localStorage
   * - User data from localStorage
   * - Any cached authentication state
   *
   * @returns {void}
   *
   * @example
   * authService.logout();
   * // User is now logged out, tokens cleared
   */
  logout(): void {
    try {
      logger.info('User logout initiated')

      // Clear all authentication data
      this.clearToken()
      this.clearRefreshToken()
      this.clearUser()

      logger.info('User logout successful')
    } catch (error) {
      logger.error('Logout error', error)
      // Still clear tokens even if error occurs
      this.clearToken()
      this.clearRefreshToken()
      this.clearUser()
    }
  }

  /**
   * Request password reset for forgotten password
   * Sends reset link to user's email
   *
   * @param {string} email - User's email address
   * @returns {Promise<void>}
   * @throws {Error} If request fails
   *
   * @example
   * await authService.forgotPassword('user@example.com');
   * // Email with reset link sent to user
   */
  async forgotPassword(email: string): Promise<void> {
    try {
      logger.info('Forgot password request initiated', { email })

      const payload: ForgotPasswordPayload = { email }
      await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, payload)

      logger.info('Forgot password email sent', { email })
    } catch (error) {
      logger.error('Forgot password request failed', error, { email })
      const errorResponse = errorHandler.handle(error)
      throw new Error(errorResponse.userMessage)
    }
  }

  /**
   * Reset password with reset token
   * Called after user clicks reset link in email
   *
   * @param {string} token - Reset token from email link
   * @param {string} newPassword - New password
   * @returns {Promise<void>}
   * @throws {Error} If reset fails
   *
   * @example
   * await authService.resetPassword('reset_token_123', 'NewPassword123');
   * // Password has been reset
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      logger.info('Password reset initiated')

      const payload: ResetPasswordPayload = {
        token,
        newPassword,
        confirmPassword: newPassword,
      }

      await api.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, payload)

      logger.info('Password reset successful')
    } catch (error) {
      logger.error('Password reset failed', error)
      const errorResponse = errorHandler.handle(error)
      throw new Error(errorResponse.userMessage)
    }
  }

  /**
   * Get current authenticated user information
   *
   * @returns {Promise<User>} Current user data
   * @throws {Error} If request fails or user not authenticated
   *
   * @example
   * const user = await authService.getCurrentUser();
   * // Returns: { userID: 1, email: 'user@example.com', ... }
   */
  async getCurrentUser(): Promise<User> {
    try {
      logger.debug('Fetching current user information')

      const response = await api.get<ApiResponse<User>>(API_ENDPOINTS.USERS.CURRENT)
      const user = response.data.data
      if (!user) throw new Error('No user data received')

      // Update stored user data
      this.storeUser(user)

      logger.debug('Current user fetched successfully', { userID: user.userID })

      return user
    } catch (error) {
      logger.error('Failed to fetch current user', error)
      const errorResponse = errorHandler.handle(error)
      throw new Error(errorResponse.userMessage)
    }
  }

  /**
   * Refresh authentication token
   * Used to extend session without requiring re-login
   *
   * @returns {Promise<LoginResponse>} New token and user data
   * @throws {Error} If refresh fails
   *
   * @example
   * const response = await authService.refreshToken();
   * // Returns: { token: 'new_jwt_token', user: { ... } }
   */
  async refreshToken(): Promise<LoginResponse> {
    try {
      logger.info('Token refresh initiated')

      const refreshToken = this.getRefreshToken()
      if (!refreshToken) {
        throw new Error('No refresh token available')
      }

      const response = await api.post<ApiResponse<LoginResponse>>(
        API_ENDPOINTS.AUTH.REFRESH_TOKEN,
        { refreshToken },
      )

      const loginData = response.data.data
      if (!loginData) throw new Error('No data received from token refresh')

      // Update stored tokens
      this.storeToken(loginData.token)
      if (loginData.refreshToken) {
        this.storeRefreshToken(loginData.refreshToken)
      }
      this.storeUser(loginData.user)

      logger.info('Token refresh successful')

      return loginData
    } catch (error) {
      logger.error('Token refresh failed', error)
      // Clear tokens on refresh failure
      this.clearToken()
      this.clearRefreshToken()
      const errorResponse = errorHandler.handle(error)
      throw new Error(errorResponse.userMessage)
    }
  }

  /**
   * Verify if token is still valid
   *
   * @returns {Promise<boolean>} True if token is valid
   *
   * @example
   * const isValid = await authService.verifyToken();
   */
  async verifyToken(): Promise<boolean> {
    try {
      const token = this.getToken()
      if (!token) {
        return false
      }

      await api.post(API_ENDPOINTS.AUTH.VERIFY_TOKEN, { token })
      return true
    } catch (error) {
      logger.debug('Token verification failed', error)
      return false
    }
  }

  // ========================================================================
  // TOKEN MANAGEMENT METHODS
  // ========================================================================

  /**
   * Store JWT token in localStorage
   *
   * @param {string} token - JWT token to store
   * @private
   */
  private storeToken(token: string): void {
    try {
      localStorage.setItem(this.tokenKey, token)
      logger.debug('Token stored in localStorage')
    } catch (error) {
      logger.error('Failed to store token', error)
    }
  }

  /**
   * Retrieve JWT token from localStorage
   *
   * @returns {string | null} Stored JWT token or null if not found
   */
  getToken(): string | null {
    try {
      return localStorage.getItem(this.tokenKey)
    } catch (error) {
      logger.error('Failed to retrieve token', error)
      return null
    }
  }

  /**
   * Clear JWT token from localStorage
   *
   * @private
   */
  private clearToken(): void {
    try {
      localStorage.removeItem(this.tokenKey)
      logger.debug('Token cleared from localStorage')
    } catch (error) {
      logger.error('Failed to clear token', error)
    }
  }

  /**
   * Store refresh token in localStorage
   *
   * @param {string} token - Refresh token to store
   * @private
   */
  private storeRefreshToken(token: string): void {
    try {
      localStorage.setItem(this.refreshTokenKey, token)
      logger.debug('Refresh token stored in localStorage')
    } catch (error) {
      logger.error('Failed to store refresh token', error)
    }
  }

  /**
   * Retrieve refresh token from localStorage
   *
   * @returns {string | null} Stored refresh token or null if not found
   * @private
   */
  private getRefreshToken(): string | null {
    try {
      return localStorage.getItem(this.refreshTokenKey)
    } catch (error) {
      logger.error('Failed to retrieve refresh token', error)
      return null
    }
  }

  /**
   * Clear refresh token from localStorage
   *
   * @private
   */
  private clearRefreshToken(): void {
    try {
      localStorage.removeItem(this.refreshTokenKey)
      logger.debug('Refresh token cleared from localStorage')
    } catch (error) {
      logger.error('Failed to clear refresh token', error)
    }
  }

  /**
   * Store user data in localStorage
   *
   * @param {User} user - User data to store
   * @private
   */
  private storeUser(user: User): void {
    try {
      localStorage.setItem(this.userKey, JSON.stringify(user))
      logger.debug('User data stored in localStorage', { userID: user.userID })
    } catch (error) {
      logger.error('Failed to store user data', error)
    }
  }

  /**
   * Retrieve user data from localStorage
   *
   * @returns {User | null} Stored user data or null if not found
   */
  getUser(): User | null {
    try {
      const userData = localStorage.getItem(this.userKey)
      return userData ? JSON.parse(userData) : null
    } catch (error) {
      logger.error('Failed to retrieve user data', error)
      return null
    }
  }

  /**
   * Clear user data from localStorage
   *
   * @private
   */
  private clearUser(): void {
    try {
      localStorage.removeItem(this.userKey)
      logger.debug('User data cleared from localStorage')
    } catch (error) {
      logger.error('Failed to clear user data', error)
    }
  }

  /**
   * Check if user is authenticated
   *
   * @returns {boolean} True if token exists and user is logged in
   */
  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUser()
  }

  /**
   * Clear all authentication data
   * Useful for complete logout or session cleanup
   *
   * @private
   */
  private clearAllAuthData(): void {
    this.clearToken()
    this.clearRefreshToken()
    this.clearUser()
    logger.debug('All authentication data cleared')
  }
}

/**
 * Create singleton instance of AuthService
 */
export const authService = new AuthService()

export default authService
