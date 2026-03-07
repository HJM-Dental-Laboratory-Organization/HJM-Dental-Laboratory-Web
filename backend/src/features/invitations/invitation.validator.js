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

module.exports = {
  createInvitationSchema,
  updateInvitationSchema,
  invitationStatusEnum
};
