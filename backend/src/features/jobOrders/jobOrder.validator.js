const { z } = require('zod');

/**
 * Job order status enum
 * Validates: Requirements 6.6
 */
const jobOrderStatusEnum = z.enum(['new', 'needs-review', 'in-progress', 'completed', 'cancelled', 'accepted', 'declined']);

/**
 * Create job order validation schema
 * Validates: Requirements 4.1, 6.4, 6.5, 6.6
 */
const createJobOrderSchema = z.object({
  clientID: z.number()
    .int('Client ID must be an integer')
    .positive('Client ID must be positive'),
  caseID: z.number()
    .int('Case ID must be an integer')
    .positive('Case ID must be positive')
    .optional()
    .nullable(),
  technicianID: z.number()
    .int('Technician ID must be an integer')
    .positive('Technician ID must be positive')
    .optional()
    .nullable(),
  patientName: z.string()
    .trim()
    .max(50, 'Patient name must not exceed 50 characters')
    .optional()
    .nullable(),
  dateAdded: z.string()
    .datetime('Date added must be a valid ISO 8601 datetime')
    .optional(),
  jobOrderStatus: jobOrderStatusEnum.optional(),
  jobOrderDescription: z.string()
    .trim()
    .optional()
    .nullable(),
  jobOrderQuantity: z.number()
    .int('Quantity must be an integer')
    .positive('Quantity must be positive')
    .optional(),
  dueDate: z.string()
    .datetime('Due date must be a valid ISO 8601 datetime')
    .optional()
    .nullable(),
  note: z.string()
    .trim()
    .optional()
    .nullable(),
  remarks: z.string()
    .trim()
    .optional()
    .nullable()
}).refine(
  (data) => {
    // If both dateAdded and dueDate are provided, dueDate must be after dateAdded
    if (data.dateAdded && data.dueDate) {
      const dateAdded = new Date(data.dateAdded);
      const dueDate = new Date(data.dueDate);
      return dueDate > dateAdded;
    }
    return true;
  },
  {
    message: 'Due date must be after date added',
    path: ['dueDate']
  }
);

/**
 * Update job order validation schema
 * Validates: Requirements 4.1, 6.4, 6.5, 6.6
 */
const updateJobOrderSchema = z.object({
  clientID: z.number()
    .int('Client ID must be an integer')
    .positive('Client ID must be positive')
    .optional(),
  caseID: z.number()
    .int('Case ID must be an integer')
    .positive('Case ID must be positive')
    .optional()
    .nullable(),
  technicianID: z.number()
    .int('Technician ID must be an integer')
    .positive('Technician ID must be positive')
    .optional()
    .nullable(),
  patientName: z.string()
    .trim()
    .max(50, 'Patient name must not exceed 50 characters')
    .optional()
    .nullable(),
  jobOrderStatus: jobOrderStatusEnum.optional(),
  jobOrderDescription: z.string()
    .trim()
    .optional()
    .nullable(),
  jobOrderQuantity: z.number()
    .int('Quantity must be an integer')
    .positive('Quantity must be positive')
    .optional(),
  dueDate: z.string()
    .datetime('Due date must be a valid ISO 8601 datetime')
    .optional()
    .nullable(),
  completionDate: z.string()
    .datetime('Completion date must be a valid ISO 8601 datetime')
    .optional()
    .nullable(),
  note: z.string()
    .trim()
    .optional()
    .nullable(),
  remarks: z.string()
    .trim()
    .optional()
    .nullable()
}).strict().refine(
  (data) => {
    // If status is 'completed', completion date is required
    if (data.jobOrderStatus === 'completed' && !data.completionDate) {
      return false;
    }
    return true;
  },
  {
    message: 'Completion date is required when status is completed',
    path: ['completionDate']
  }
);

const cancelJobOrderSchema = z.object({
  reason: z.string()
    .trim()
    .min(3, 'Cancellation reason must be at least 3 characters')
    .max(300, 'Cancellation reason must not exceed 300 characters')
});

module.exports = {
  createJobOrderSchema,
  updateJobOrderSchema,
  cancelJobOrderSchema,
  jobOrderStatusEnum
};
