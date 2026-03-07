const { z } = require('zod');

/**
 * Create clinic validation schema
 * Validates: Requirements 4.1, 25.2
 */
const createClinicSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Clinic name must be at least 2 characters')
    .max(100, 'Clinic name must not exceed 100 characters'),
  address: z.string()
    .trim()
    .max(255, 'Address must not exceed 255 characters')
    .optional()
    .nullable()
});

/**
 * Update clinic validation schema
 * Validates: Requirements 4.1, 25.2
 */
const updateClinicSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Clinic name must be at least 2 characters')
    .max(100, 'Clinic name must not exceed 100 characters')
    .optional(),
  address: z.string()
    .trim()
    .max(255, 'Address must not exceed 255 characters')
    .optional()
    .nullable()
}).strict();

module.exports = {
  createClinicSchema,
  updateClinicSchema
};
