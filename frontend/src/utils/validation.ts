/**
 * Email validation utilities
 */
import { VALIDATION } from '../constants'

export const validateEmail = (email: string): { isValid: boolean; error: string } => {
  if (!email.trim()) {
    return { isValid: false, error: '' }
  }

  if (!VALIDATION.EMAIL_REGEX.test(email)) {
    return { isValid: false, error: 'Invalid email format' }
  }

  const [username, domain] = email.split('@')

  if (!username || username.length < VALIDATION.MIN_EMAIL_USERNAME_LENGTH) {
    return {
      isValid: false,
      error: `Email username must be at least ${VALIDATION.MIN_EMAIL_USERNAME_LENGTH} characters`,
    }
  }

  if (username.length > VALIDATION.MAX_EMAIL_USERNAME_LENGTH) {
    return {
      isValid: false,
      error: `Email username must be at most ${VALIDATION.MAX_EMAIL_USERNAME_LENGTH} characters`,
    }
  }

  if (!/[a-zA-Z]/.test(username)) {
    return { isValid: false, error: 'Email username must contain at least one letter' }
  }

  if (!/^[a-zA-Z0-9._-]+$/.test(username)) {
    return {
      isValid: false,
      error: 'Email username can only contain letters, numbers, periods, hyphens, and underscores',
    }
  }

  if (username.startsWith('.') || username.endsWith('.')) {
    return { isValid: false, error: 'Email username cannot start or end with a period' }
  }

  if (username.startsWith('-') || username.startsWith('_')) {
    return { isValid: false, error: 'Email username cannot start with hyphen or underscore' }
  }

  if (username.endsWith('-') || username.endsWith('_')) {
    return { isValid: false, error: 'Email username cannot end with hyphen or underscore' }
  }

  if (username.includes('..')) {
    return { isValid: false, error: 'Email username cannot have consecutive periods' }
  }

  if (!domain || !domain.includes('.')) {
    return { isValid: false, error: 'Invalid email domain format' }
  }

  if (!/^[a-zA-Z0-9.-]+$/.test(domain)) {
    return { isValid: false, error: 'Invalid email domain format' }
  }

  return { isValid: true, error: '' }
}

/**
 * Password validation utilities
 */
export const validatePassword = (
  password: string,
  minLength: number = VALIDATION.MIN_PASSWORD_LENGTH,
): { isValid: boolean; error: string } => {
  if (!password) {
    return { isValid: false, error: 'Password is required' }
  }

  if (password.length < minLength) {
    return { isValid: false, error: `Password must be at least ${minLength} characters` }
  }

  return { isValid: true, error: '' }
}

/**
 * Generic string validation
 */
export const validateRequired = (
  value: string,
  fieldName: string = 'Field',
): { isValid: boolean; error: string } => {
  if (!value || !value.trim()) {
    return { isValid: false, error: `${fieldName} is required` }
  }
  return { isValid: true, error: '' }
}
