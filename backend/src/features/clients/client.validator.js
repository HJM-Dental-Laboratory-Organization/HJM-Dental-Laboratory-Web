const { z } = require('zod');

/**
 * Create client validation schema
 * Validates: Requirements 4.1, 5.1
 */
const createClientSchema = z.object({
  clientName: z.string()
    .trim()
    .min(2, 'Client name must be at least 2 characters')
    .max(50, 'Client name must not exceed 50 characters'),
  clinicID: z.number()
    .int('Clinic ID must be an integer')
    .positive('Clinic ID must be positive')
    .optional()
    .nullable(),
  contactInfo: z.string()
    .trim()
    .max(100, 'Contact info must not exceed 100 characters')
    .optional()
    .nullable()
});

/**
 * Update client validation schema
 * Validates: Requirements 4.1, 5.1
 */
const updateClientSchema = z.object({
  clientName: z.string()
    .trim()
    .min(2, 'Client name must be at least 2 characters')
    .max(50, 'Client name must not exceed 50 characters')
    .optional(),
  clinicID: z.number()
    .int('Clinic ID must be an integer')
    .positive('Clinic ID must be positive')
    .optional()
    .nullable(),
  contactInfo: z.string()
    .trim()
    .max(100, 'Contact info must not exceed 100 characters')
    .optional()
    .nullable()
}).strict();

module.exports = {
  createClientSchema,
  updateClientSchema
};
