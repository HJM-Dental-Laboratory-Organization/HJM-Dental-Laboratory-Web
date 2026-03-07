const { z } = require('zod');

/**
 * Create user validation schema
 * Validates: Requirements 4.1, 8.1
 */
const createUserSchema = z.object({
  username: z.string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must not exceed 50 characters'),
  email: z.string()
    .trim()
    .email('Invalid email format'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain uppercase letter')
    .regex(/[a-z]/, 'Password must contain lowercase letter')
    .regex(/[0-9]/, 'Password must contain number'),
  fullName: z.string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must not exceed 100 characters'),
  role: z.enum(['admin', 'staff', 'technician'], {
    errorMap: () => ({ message: 'Role must be one of: admin, staff, technician' })
  })
});

/**
 * Update user validation schema
 * Validates: Requirements 4.1, 8.1
 */
const updateUserSchema = z.object({
  username: z.string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(50, 'Username must not exceed 50 characters')
    .optional(),
  email: z.string()
    .trim()
    .email('Invalid email format')
    .optional(),
  fullName: z.string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must not exceed 100 characters')
    .optional(),
  role: z.enum(['admin', 'staff', 'technician'], {
    errorMap: () => ({ message: 'Role must be one of: admin, staff, technician' })
  }).optional()
}).strict();

/**
 * Update user status validation schema
 * Validates: Requirements 4.1, 8.1
 */
const updateUserStatusSchema = z.object({
  status: z.enum(['active', 'inactive', 'suspended'], {
    errorMap: () => ({ message: 'Status must be one of: active, inactive, suspended' })
  })
});

module.exports = {
  createUserSchema,
  updateUserSchema,
  updateUserStatusSchema
};
