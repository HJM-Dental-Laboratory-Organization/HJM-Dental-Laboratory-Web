/**
 * User type representing an authenticated user
 */
export interface User {
  userID: number
  username: string
  email: string
  fullName: string
  name?: string
  profileImage?: string
  role: 'admin' | 'staff' | 'technician' | 'client' | 'dentist'
  clientID?: number
  clinicID?: number
  status: 'active' | 'inactive' | 'suspended'
  createdAt: Date | string
  updatedAt: Date | string
}

/**
 * Login credentials for authentication
 */
export interface LoginCredentials {
  email: string
  password: string
}

/**
 * Payload for user registration
 */
export interface RegisterPayload {
  email: string
  password: string
  fullName: string
  username: string
  invitationCode?: string
}

/**
 * Payload for updating user profile
 */
export interface UpdateUserPayload {
  fullName?: string
  username?: string
  email?: string
}
