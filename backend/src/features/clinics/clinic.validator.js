const { z } = require('zod');

/**
 * Create clinic validation schema
 * Supports both { name, address } and { clinicName, clinicAddress }
 * Validates: Requirements 4.1, 25.2
 */
const createClinicSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Clinic name must be at least 2 characters')
    .max(100, 'Clinic name must not exceed 100 characters')
    .optional(),
  clinicName: z.string()
    .trim()
    .min(2, 'Clinic name must be at least 2 characters')
    .max(100, 'Clinic name must not exceed 100 characters')
    .optional(),
  address: z.string()
    .trim()
    .max(255, 'Address must not exceed 255 characters')
    .optional()
    .nullable(),
  clinicAddress: z.string()
    .trim()
    .max(255, 'Address must not exceed 255 characters')
    .optional()
    .nullable()
}).refine(
  (data) => Boolean(data.name || data.clinicName),
  {
    message: 'Clinic name is required',
    path: ['name']
  }
).transform((data) => ({
  name: data.name || data.clinicName,
  address: data.address !== undefined ? data.address : (data.clinicAddress ?? null)
}));

/**
 * Update clinic validation schema
 * Supports both { name, address } and { clinicName, clinicAddress }
 * Validates: Requirements 4.1, 25.2
 */
const updateClinicSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Clinic name must be at least 2 characters')
    .max(100, 'Clinic name must not exceed 100 characters')
    .optional(),
  clinicName: z.string()
    .trim()
    .min(2, 'Clinic name must be at least 2 characters')
    .max(100, 'Clinic name must not exceed 100 characters')
    .optional(),
  address: z.string()
    .trim()
    .max(255, 'Address must not exceed 255 characters')
    .optional()
    .nullable(),
  clinicAddress: z.string()
    .trim()
    .max(255, 'Address must not exceed 255 characters')
    .optional()
    .nullable()
}).strict().transform((data) => {
  const result = {};
  if (data.name !== undefined || data.clinicName !== undefined) {
    result.name = data.name !== undefined ? data.name : data.clinicName;
  }
  if (data.address !== undefined || data.clinicAddress !== undefined) {
    result.address = data.address !== undefined ? data.address : data.clinicAddress;
  }
  return result;
});

module.exports = {
  createClinicSchema,
  updateClinicSchema
};
