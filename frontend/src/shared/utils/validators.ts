/**
 * Form Validators
 * Comprehensive validation functions for common form fields
 * Validates: Requirements 12 (Form Validation)
 */

/**
 * Validator function type
 * Returns error message if invalid, undefined if valid
 */
export type ValidatorFn = (value: any) => string | undefined

/**
 * Validation result type
 */
export interface ValidationResult {
  isValid: boolean
  error?: string
}

/**
 * Email validator - RFC 5322 format validation
 * Validates: Requirements 12.1 (email format validation)
 */
export const validateEmail = (email: string): ValidationResult => {
  if (!email) {
    return { isValid: false, error: 'Email is required' }
  }

  // RFC 5322 simplified regex pattern
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' }
  }

  return { isValid: true }
}

/**
 * Password validator - minimum 8 characters, uppercase, lowercase, number
 * Validates: Requirements 12.2 (password complexity)
 */
export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { isValid: false, error: 'Password is required' }
  }

  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters' }
  }

  if (!/[A-Z]/.test(password)) {
    return { isValid: false, error: 'Password must contain at least one uppercase letter' }
  }

  if (!/[a-z]/.test(password)) {
    return { isValid: false, error: 'Password must contain at least one lowercase letter' }
  }

  if (!/\d/.test(password)) {
    return { isValid: false, error: 'Password must contain at least one number' }
  }

  return { isValid: true }
}

/**
 * Required field validator
 * Validates: Requirements 12.3 (required fields validation)
 */
export const validateRequired = (
  value: any,
  fieldName: string = 'This field',
): ValidationResult => {
  if (value === null || value === undefined || value === '') {
    return { isValid: false, error: `${fieldName} is required` }
  }

  if (typeof value === 'string' && value.trim() === '') {
    return { isValid: false, error: `${fieldName} is required` }
  }

  if (Array.isArray(value) && value.length === 0) {
    return { isValid: false, error: `${fieldName} is required` }
  }

  return { isValid: true }
}

/**
 * Numeric field validator - positive numbers, valid range
 * Validates: Requirements 12.4 (numeric fields validation)
 */
export const validateNumeric = (
  value: any,
  options: { min?: number; max?: number; allowNegative?: boolean } = {},
): ValidationResult => {
  const { min, max, allowNegative = false } = options

  if (value === '' || value === null || value === undefined) {
    return { isValid: false, error: 'Please enter a number' }
  }

  const num = Number(value)

  if (isNaN(num)) {
    return { isValid: false, error: 'Please enter a valid number' }
  }

  if (!allowNegative && num < 0) {
    return { isValid: false, error: 'Number must be positive' }
  }

  if (min !== undefined && num < min) {
    return { isValid: false, error: `Number must be at least ${min}` }
  }

  if (max !== undefined && num > max) {
    return { isValid: false, error: `Number must be at most ${max}` }
  }

  return { isValid: true }
}

/**
 * Date field validator - valid date format, future dates if needed
 * Validates: Requirements 12.5 (date fields validation)
 */
export const validateDate = (
  value: any,
  options: { requireFuture?: boolean; requirePast?: boolean } = {},
): ValidationResult => {
  const { requireFuture = false, requirePast = false } = options

  if (!value) {
    return { isValid: false, error: 'Date is required' }
  }

  const date = new Date(value)

  if (isNaN(date.getTime())) {
    return { isValid: false, error: 'Please enter a valid date' }
  }

  const now = new Date()
  now.setHours(0, 0, 0, 0)

  if (requireFuture) {
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date < tomorrow) {
      return { isValid: false, error: 'Date must be in the future' }
    }
  }

  if (requirePast) {
    if (date > now) {
      return { isValid: false, error: 'Date must be in the past' }
    }
  }

  return { isValid: true }
}

/**
 * Name validator - minimum 2 characters, maximum 100 characters
 * Validates: Requirements 12 (form validation)
 */
export const validateName = (name: string): ValidationResult => {
  if (!name) {
    return { isValid: false, error: 'Name is required' }
  }

  const trimmedName = name.trim()

  if (trimmedName.length < 2) {
    return { isValid: false, error: 'Name must be at least 2 characters' }
  }

  if (trimmedName.length > 100) {
    return { isValid: false, error: 'Name must be at most 100 characters' }
  }

  return { isValid: true }
}

/**
 * Phone number validator - format (XXX) XXX-XXXX
 * Validates: Requirements 12 (form validation)
 */
export const validatePhoneNumber = (phone: string): ValidationResult => {
  if (!phone) {
    return { isValid: false, error: 'Phone number is required' }
  }

  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, '')

  if (digitsOnly.length !== 10) {
    return { isValid: false, error: 'Phone number must be 10 digits' }
  }

  return { isValid: true }
}

/**
 * URL validator - valid URL format
 * Validates: Requirements 12 (form validation)
 */
export const validateURL = (url: string): ValidationResult => {
  if (!url) {
    return { isValid: false, error: 'URL is required' }
  }

  try {
    new URL(url)
    return { isValid: true }
  } catch {
    return { isValid: false, error: 'Please enter a valid URL' }
  }
}

/**
 * Invitation code validator - alphanumeric format
 * Validates: Requirements 12 (form validation)
 */
export const validateInvitationCode = (code: string): ValidationResult => {
  if (!code) {
    return { isValid: false, error: 'Invitation code is required' }
  }

  const trimmedCode = code.trim()

  if (!/^[a-zA-Z0-9]+$/.test(trimmedCode)) {
    return { isValid: false, error: 'Invitation code must contain only letters and numbers' }
  }

  if (trimmedCode.length < 6) {
    return { isValid: false, error: 'Invitation code must be at least 6 characters' }
  }

  return { isValid: true }
}

/**
 * Min length validator
 */
export const validateMinLength = (value: string, minLength: number): ValidationResult => {
  if (!value) {
    return { isValid: false, error: `Minimum length is ${minLength} characters` }
  }

  if (value.length < minLength) {
    return { isValid: false, error: `Minimum length is ${minLength} characters` }
  }

  return { isValid: true }
}

/**
 * Max length validator
 */
export const validateMaxLength = (value: string, maxLength: number): ValidationResult => {
  if (!value) {
    return { isValid: true }
  }

  if (value.length > maxLength) {
    return { isValid: false, error: `Maximum length is ${maxLength} characters` }
  }

  return { isValid: true }
}

/**
 * Match validator - for confirming passwords, etc.
 */
export const validateMatch = (
  value: string,
  matchValue: string,
  fieldName: string = 'Field',
): ValidationResult => {
  if (value !== matchValue) {
    const verb = fieldName.endsWith('s') ? 'do' : 'does'
    return { isValid: false, error: `${fieldName} ${verb} not match` }
  }

  return { isValid: true }
}

/**
 * Compose multiple validators
 * Returns first error found, or undefined if all valid
 */
export const composeValidators =
  (validators: ValidatorFn[]) =>
  (value: any): string | undefined => {
    for (const validator of validators) {
      const error = validator(value)
      if (error) {
        return error
      }
    }
    return undefined
  }
