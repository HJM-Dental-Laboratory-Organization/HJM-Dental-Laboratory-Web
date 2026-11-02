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
 * Supports both { name, inviteCode } and { fullName, username, invitationCode }
 * Validates: Requirements 4.1, 4.4, 4.5, 4.7
 */
const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must not exceed 100 characters')
    .optional(),
  fullName: z.string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must not exceed 100 characters')
    .optional(),
  username: z.string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must not exceed 50 characters')
    .optional(),
  email: z.string()
    .trim()
    .email('Invalid email format')
    .min(1, 'Email is required'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string().optional(),
  inviteCode: z.string()
    .trim()
    .min(1, 'Invitation code is required')
    .optional(),
  invitationCode: z.string()
    .trim()
    .min(1, 'Invitation code is required')
    .optional()
}).refine(
  (data) => Boolean(data.name || data.fullName),
  {
    message: 'Name is required',
    path: ['name']
  }
).refine(
  (data) => Boolean(data.inviteCode || data.invitationCode),
  {
    message: 'Invitation code is required',
    path: ['inviteCode']
  }
).transform((data) => ({
  ...data,
  name: data.name || data.fullName,
  inviteCode: data.inviteCode || data.invitationCode
}));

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
    .optional(),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .optional(),
  confirmPassword: z.string().optional()
}).refine(
  (data) => Boolean(data.newPassword || data.password),
  {
    message: 'New password is required',
    path: ['newPassword']
  }
).transform((data) => ({
  ...data,
  newPassword: data.newPassword || data.password
}));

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
