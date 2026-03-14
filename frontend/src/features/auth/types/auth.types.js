/**
 * Auth Types
 * Type definitions for authentication
 */

/**
 * @typedef {Object} User
 * @property {number} userID
 * @property {string} username
 * @property {string} email
 * @property {string} fullName
 * @property {'admin' | 'staff' | 'technician'} role
 * @property {'active' | 'inactive' | 'suspended'} status
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} AuthState
 * @property {User | null} user
 * @property {string | null} token
 * @property {boolean} isAuthenticated
 * @property {boolean} isLoading
 * @property {string | null} error
 */

export {};
