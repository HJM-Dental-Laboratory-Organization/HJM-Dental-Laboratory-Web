const { z } = require('zod');

/**
 * Invitation status enum
 * Validates: Requirement 4.1
 */
const invitationStatusEnum = z.enum(['pending', 'accepted', 'expired', 'declined'], {
  errorMap: () => ({ message: 'Status must be one of: pending, accepted, expired, declined' })
});

/**
 * Create invitation validation schema
 * Validates: Requirements 4.1, 4.4
 */
const createInvitationSchema = z.object({
  email: z.string()
    .trim()
    .email('Invalid email format')
    .min(1, 'Email is required')
});

/**
 * Update invitation validation schema (optional fields)
 * Validates: Requirements 4.1, 4.4
 */
const updateInvitationSchema = z.object({
  status: invitationStatusEnum.optional()
}).strict();

/**
 * Validate invitation code schema
 */
const validateInvitationSchema = z.object({
  code: z.string().trim().min(1, 'Invitation code is required').optional(),
  token: z.string().trim().min(1, 'Invitation token is required').optional(),
  invitationCode: z.string().trim().min(1, 'Invitation code is required').optional()
}).refine(
  (data) => Boolean(data.code || data.token || data.invitationCode),
  {
    message: 'Invitation code is required',
    path: ['code']
  }
);

module.exports = {
  createInvitationSchema,
  updateInvitationSchema,
  validateInvitationSchema,
  invitationStatusEnum
};
