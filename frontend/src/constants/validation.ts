/**
 * Validation patterns and rules
 */

export const VALIDATION = {
  EMAIL_REGEX: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  MIN_PASSWORD_LENGTH: 8,
  MIN_NAME_LENGTH: 2,
  MIN_EMAIL_USERNAME_LENGTH: 3,
  MAX_EMAIL_USERNAME_LENGTH: 64,
};

export const ERROR_MESSAGES = {
  REQUIRED_FIELD: 'This field is required',
  INVALID_EMAIL: 'Invalid email format',
  PASSWORD_TOO_SHORT: `Password must be at least ${VALIDATION.MIN_PASSWORD_LENGTH} characters`,
  PASSWORD_MISMATCH: 'Passwords do not match',
  EMAIL_MISMATCH: 'Email addresses do not match',
};
