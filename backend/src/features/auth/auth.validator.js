const { z } = require('zod');

/**
 * Login validation schema
 * Validates: Requirements 4.1, 4.4
 */
const loginSchema = z.object({
  email: z.string()
    .trim()
    .email('Invalid email format')
    .min(1, 'Email is required'),
  password: z.string()
    .min(1, 'Password is required')
});

/**
 * Register validation schema
 * Validates: Requirements 4.1, 4.4, 4.5, 4.7
 */
const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters'),
  email: z.string()
    .trim()
    .email('Invalid email format')
    .min(1, 'Email is required'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  inviteCode: z.string()
    .trim()
    .min(1, 'Invitation code is required')
});

/**
 * Forgot password validation schema
 * Validates: Requirements 4.1, 4.4, 4.7
 */
const forgotPasswordSchema = z.object({
  email: z.string()
    .trim()
    .email('Invalid email format')
    .min(1, 'Email is required')
});

/**
 * Reset password validation schema
 * Validates: Requirements 4.1, 4.5, 4.7
 */
const resetPasswordSchema = z.object({
  token: z.string()
    .trim()
    .min(1, 'Reset token is required'),
  newPassword: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
});

/**
 * Validate reset token schema
 */
const validateResetTokenSchema = z.object({
  token: z.string()
    .trim()
    .min(1, 'Reset token is required')
});

module.exports = {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  validateResetTokenSchema
};
