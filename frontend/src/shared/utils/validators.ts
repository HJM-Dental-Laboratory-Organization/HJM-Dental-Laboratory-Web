/**
 * Form validation utilities
 * Provides validation functions for common form fields
 */

/**
 * Validates email format
 * @param email - Email address to validate
 * @returns Error message if invalid, empty string if valid
 */
export const validateEmail = (email: string): string => {
  if (!email) {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Invalid email format';
  }
  return '';
};

/**
 * Validates password complexity
 * Requirements: 8+ characters, at least one uppercase, one lowercase, one number
 * @param password - Password to validate
 * @returns Error message if invalid, empty string if valid
 */
export const validatePassword = (password: string): string => {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/\d/.test(password)) {
    return 'Password must contain at least one number';
  }
  return '';
};

/**
 * Validates required field is not empty
 * @param value - Value to validate
 * @param fieldName - Name of the field for error message
 * @returns Error message if invalid, empty string if valid
 */
export const validateRequired = (value: string | number | boolean, fieldName: string = 'This field'): string => {
  if (value === '' || value === null || value === undefined) {
    return `${fieldName} is required`;
  }
  return '';
};

/**
 * Validates numeric field contains valid number
 * @param value - Value to validate
 * @returns Error message if invalid, empty string if valid
 */
export const validateNumber = (value: string | number): string => {
  if (value === '' || value === null || value === undefined) {
    return 'This field is required';
  }
  const num = Number(value);
  if (isNaN(num)) {
    return 'Must be a valid number';
  }
  return '';
};

/**
 * Validates date field contains valid date
 * @param value - Date string to validate (ISO format or common formats)
 * @returns Error message if invalid, empty string if valid
 */
export const validateDate = (value: string): string => {
  if (!value) {
    return 'Date is required';
  }
  const date = new Date(value);
  if (isNaN(date.getTime())) {
    return 'Invalid date format';
  }
  return '';
};

/**
 * Validates minimum length
 * @param value - Value to validate
 * @param minLength - Minimum length required
 * @returns Error message if invalid, empty string if valid
 */
export const validateMinLength = (value: string, minLength: number): string => {
  if (!value) {
    return 'This field is required';
  }
  if (value.length < minLength) {
    return `Must be at least ${minLength} characters`;
  }
  return '';
};

/**
 * Validates maximum length
 * @param value - Value to validate
 * @param maxLength - Maximum length allowed
 * @returns Error message if invalid, empty string if valid
 */
export const validateMaxLength = (value: string, maxLength: number): string => {
  if (value && value.length > maxLength) {
    return `Must not exceed ${maxLength} characters`;
  }
  return '';
};

/**
 * Validates value matches pattern
 * @param value - Value to validate
 * @param pattern - Regex pattern to match
 * @param message - Custom error message
 * @returns Error message if invalid, empty string if valid
 */
export const validatePattern = (value: string, pattern: RegExp, message: string = 'Invalid format'): string => {
  if (!value) {
    return 'This field is required';
  }
  if (!pattern.test(value)) {
    return message;
  }
  return '';
};
