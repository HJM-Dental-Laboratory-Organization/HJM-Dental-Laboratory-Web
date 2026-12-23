const { z } = require('zod');

/**
 * Payment status enum
 * Validates: Requirements 10.3
 */
const paymentStatusEnum = z.enum(['pending', 'completed', 'failed', 'refunded']);

/**
 * Create payment validation schema
 * Validates: Requirements 4.1, 10.2, 10.3
 */
const createPaymentSchema = z.object({
  jobOrderID: z.number()
    .int('Job Order ID must be an integer')
    .positive('Job Order ID must be positive'),
  amount: z.number()
    .positive('Amount must be positive'),
  caseTotal: z.number()
    .positive('Case total must be positive')
    .optional(),
  status: paymentStatusEnum.optional(),
  paymentDate: z.string()
    .datetime('Payment date must be a valid ISO 8601 datetime')
    .optional(),
  notes: z.string()
    .trim()
    .optional()
    .nullable()
});

/**
 * Update payment validation schema
 * Validates: Requirements 4.1, 10.2, 10.3
 */
const updatePaymentSchema = z.object({
  amount: z.number()
    .positive('Amount must be positive')
    .optional(),
  status: paymentStatusEnum.optional(),
  paymentDate: z.string()
    .datetime('Payment date must be a valid ISO 8601 datetime')
    .optional(),
  notes: z.string()
    .trim()
    .optional()
    .nullable()
}).strict();

module.exports = {
  createPaymentSchema,
  updatePaymentSchema,
  paymentStatusEnum
};
