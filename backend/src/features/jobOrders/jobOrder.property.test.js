const fc = require('fast-check');
const JobOrderService = require('./jobOrder.service');
const JobOrderRepository = require('./jobOrder.repository');
const ClientRepository = require('../clients/client.repository');
const { createPool, closePool } = require('../../shared/database/connection');
const logger = require('../../shared/utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../../shared/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('Job Order - Property-Based Tests', () => {
  let pool;
  let jobOrderService;
  let jobOrderRepository;
  let clientRepository;

  // Increase timeout for property-based tests
  jest.setTimeout(60000);

  beforeAll(async () => {
    pool = createPool();
    jobOrderService = new JobOrderService();
    jobOrderRepository = new JobOrderRepository();
    clientRepository = new ClientRepository();
  });

  afterAll(async () => {
    await closePool();
  });

  beforeEach(async () => {
    // Clean up test data
    await pool.execute('DELETE FROM joborder WHERE clientID IN (SELECT clientID FROM client WHERE clientName LIKE ?)', ['test-joborder-client-%']);
    await pool.execute('DELETE FROM client WHERE clientName LIKE ?', ['test-joborder-client-%']);
  });

  describe('Property 14: Foreign Key Validation', () => {
    /**
     * Property: For any job order creation or update, if a client ID is provided,
     * the client must exist in the database. If the client does not exist,
     * the operation should be rejected.
     *
     * **Validates: Requirements 4.6, 6.1, 6.2**
     */

    it('should reject job order creation with non-existent client ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 10000, max: 99999 }),
          async (nonExistentClientID) => {
            // Property: Creating job order with non-existent client should be rejected
            await expect(
              jobOrderService.createJobOrder({
                clientID: nonExistentClientID,
                patientName: 'Test Patient'
              })
            ).rejects.toThrow(/Client not found/i);
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should accept job order creation with valid client ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            patientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `patient-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`)
          }),
          async ({ clientName, patientName }) => {
            // Ensure names are valid length after processing
            if (clientName.length < 2 || patientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client first
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            // Property: Creating job order with valid client should succeed
            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: patientName.trim()
            });

            expect(jobOrder).toBeDefined();
            expect(jobOrder.jobOrderID).toBeDefined();
            expect(jobOrder.clientID).toBe(client.clientID);
            expect(jobOrder.patientName).toBe(patientName.trim());
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject job order update with non-existent client ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            invalidClientID: fc.integer({ min: 10000, max: 99999 })
          }),
          async ({ clientName, invalidClientID }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create job order first
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
            });

            // Property: Updating job order with non-existent client should be rejected
            await expect(
              jobOrderService.updateJobOrder(jobOrder.jobOrderID, {
                clientID: invalidClientID
              })
            ).rejects.toThrow(/Client not found/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 19: Job Order Default Values', () => {
    /**
     * Property: For any job order creation, if optional fields are not provided,
     * they should be set to their default values (status='new', quantity=1).
     *
     * **Validates: Requirements 6.2, 6.3**
     */

    it('should set default status to new when not provided', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            // Property: Creating job order without status should default to 'new'
            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
              // Note: jobOrderStatus not provided
            });

            expect(jobOrder.jobOrderStatus).toBe('new');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should set default quantity to 1 when not provided', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            // Property: Creating job order without quantity should default to 1
            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
              // Note: jobOrderQuantity not provided
            });

            expect(jobOrder.jobOrderQuantity).toBe(1);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should preserve provided values and not override with defaults', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            quantity: fc.integer({ min: 2, max: 100 })
          }),
          async ({ clientName, quantity }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            // Property: Provided values should not be overridden by defaults
            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient',
              jobOrderStatus: 'in-progress',
              jobOrderQuantity: quantity
            });

            expect(jobOrder.jobOrderStatus).toBe('in-progress');
            expect(jobOrder.jobOrderQuantity).toBe(quantity);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 20: Due Date Validation', () => {
    /**
     * Property: For any job order creation or update, if both dateAdded and dueDate
     * are provided, dueDate must be after dateAdded. If dueDate is before or equal to
     * dateAdded, the operation should be rejected.
     *
     * **Validates: Requirements 6.4**
     */

    it('should reject job order with dueDate before dateAdded', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            daysOffset: fc.integer({ min: -30, max: -1 })
          }),
          async ({ clientName, daysOffset }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const dateAdded = new Date();
            const dueDate = new Date(dateAdded);
            dueDate.setDate(dueDate.getDate() + daysOffset); // Set to past date

            // Property: Due date before date added should be rejected at validation level
            const { createJobOrderSchema } = require('./jobOrder.validator');
            expect(() => createJobOrderSchema.parse({
              clientID: client.clientID,
              dateAdded: dateAdded.toISOString(),
              dueDate: dueDate.toISOString()
            })).toThrow(/Due date must be after date added/i);
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should reject job order with dueDate equal to dateAdded', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const dateAdded = new Date();
            const dueDate = new Date(dateAdded); // Same date

            // Property: Due date equal to date added should be rejected at validation level
            const { createJobOrderSchema } = require('./jobOrder.validator');
            expect(() => createJobOrderSchema.parse({
              clientID: client.clientID,
              dateAdded: dateAdded.toISOString(),
              dueDate: dueDate.toISOString()
            })).toThrow(/Due date must be after date added/i);
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should accept job order with dueDate after dateAdded', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            daysOffset: fc.integer({ min: 1, max: 30 })
          }),
          async ({ clientName, daysOffset }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const dateAdded = new Date();
            const dueDate = new Date(dateAdded);
            dueDate.setDate(dueDate.getDate() + daysOffset); // Set to future date

            // Property: Due date after date added should be accepted
            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: dateAdded.toISOString(),
              dueDate: dueDate.toISOString()
            });

            expect(jobOrder).toBeDefined();
            expect(new Date(jobOrder.dueDate) > new Date(jobOrder.dateAdded)).toBe(true);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should accept job order without dueDate', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            // Property: Job order without dueDate should be accepted
            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
              // Note: dueDate not provided
            });

            expect(jobOrder).toBeDefined();
            expect(jobOrder.dueDate).toBeNull();
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 21: Completed Status Requires Completion Date', () => {
    /**
     * Property: For any job order update, if the status is set to 'completed',
     * a completion date must be provided. If status is 'completed' without
     * completion date, the operation should be rejected.
     *
     * **Validates: Requirements 6.5**
     */

    it('should reject completed status without completion date', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
            });

            // Property: Setting status to completed without completion date should be rejected
            const { updateJobOrderSchema } = require('./jobOrder.validator');
            expect(() => updateJobOrderSchema.parse({
              jobOrderStatus: 'completed'
              // Note: completionDate not provided
            })).toThrow(/Completion date is required when status is completed/i);
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should accept completed status with completion date', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
            });

            const completionDate = new Date();

            // Property: Setting status to completed with completion date should succeed
            const updatedJobOrder = await jobOrderService.updateJobOrder(jobOrder.jobOrderID, {
              jobOrderStatus: 'completed',
              completionDate: completionDate.toISOString().split('T')[0]
            });

            expect(updatedJobOrder.jobOrderStatus).toBe('completed');
            expect(updatedJobOrder.completionDate).toBeDefined();
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should allow other statuses without completion date', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            status: fc.constantFrom('new', 'in-progress', 'cancelled', 'accepted', 'declined')
          }),
          async ({ clientName, status }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
            });

            // Property: Non-completed statuses should not require completion date
            const updatedJobOrder = await jobOrderService.updateJobOrder(jobOrder.jobOrderID, {
              jobOrderStatus: status
            });

            expect(updatedJobOrder.jobOrderStatus).toBe(status);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 22: Job Order Status Enum Validation', () => {
    /**
     * Property: For any job order creation or update, the status must be one of
     * the valid enum values: new, in-progress, completed, cancelled, accepted, declined.
     * Any other status value should be rejected.
     *
     * **Validates: Requirements 6.6**
     */

    it('should reject invalid job order status values', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 20 })
            .filter(s => !['new', 'in-progress', 'completed', 'cancelled', 'accepted', 'declined'].includes(s)),
          async (invalidStatus) => {
            // Property: Invalid status should be rejected at validation level
            const { createJobOrderSchema } = require('./jobOrder.validator');
            expect(() => createJobOrderSchema.parse({
              clientID: 1,
              jobOrderStatus: invalidStatus
            })).toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should accept all valid job order status values', async () => {
      const validStatuses = ['new', 'in-progress', 'completed', 'cancelled', 'accepted', 'declined'];

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            status: fc.constantFrom(...validStatuses)
          }),
          async ({ clientName, status }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            // Property: All valid statuses should be accepted
            let jobOrder;
            if (status === 'completed') {
              jobOrder = await jobOrderService.createJobOrder({
                clientID: client.clientID,
                patientName: 'Test Patient',
                jobOrderStatus: status,
                completionDate: new Date().toISOString()
              });
            } else {
              jobOrder = await jobOrderService.createJobOrder({
                clientID: client.clientID,
                patientName: 'Test Patient',
                jobOrderStatus: status
              });
            }

            expect(jobOrder.jobOrderStatus).toBe(status);
          }
        ),
        { numRuns: 30 }
      );
    }, 60000);
  });

  describe('Property 23: Activity Logging for Operations', () => {
    /**
     * Property: For any job order operation (create, update, delete), an activity
     * log entry should be created with the operation details. The log should contain
     * the operation type, timestamp, and relevant entity information.
     *
     * **Validates: Requirements 6.7, 26.1**
     */

    it('should log job order creation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            // Clear logger mock
            logger.info.mockClear();

            // Property: Creating job order should log the operation
            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
            });

            // Verify logger was called with job order creation info
            expect(logger.info).toHaveBeenCalledWith(
              'Job order created',
              expect.objectContaining({
                jobOrderId: jobOrder.jobOrderID,
                clientId: client.clientID,
                status: 'new'
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should log job order updates', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
            });

            // Clear logger mock
            logger.info.mockClear();

            // Property: Updating job order should log the operation
            await jobOrderService.updateJobOrder(jobOrder.jobOrderID, {
              jobOrderStatus: 'in-progress'
            });

            // Verify logger was called with job order update info
            expect(logger.info).toHaveBeenCalledWith(
              'Job order updated',
              expect.objectContaining({
                jobOrderId: jobOrder.jobOrderID
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should log job order deletion', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-joborder-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderService.createJobOrder({
              clientID: client.clientID,
              patientName: 'Test Patient'
            });

            // Clear logger mock
            logger.info.mockClear();

            // Property: Deleting job order should log the operation
            await jobOrderService.deleteJobOrder(jobOrder.jobOrderID);

            // Verify logger was called with job order deletion info
            expect(logger.info).toHaveBeenCalledWith(
              'Job order deleted',
              expect.objectContaining({
                jobOrderId: jobOrder.jobOrderID
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should log errors during job order operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 10000, max: 99999 }),
          async (nonExistentClientID) => {
            // Clear logger mock
            logger.error.mockClear();

            // Property: Failed job order creation should log the error
            try {
              await jobOrderService.createJobOrder({
                clientID: nonExistentClientID,
                patientName: 'Test Patient'
              });
            } catch (error) {
              // Expected to fail
            }

            // Verify logger was called with error info
            expect(logger.error).toHaveBeenCalledWith(
              'Create job order error',
              expect.objectContaining({
                jobOrderData: expect.any(Object)
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    });
  });
});
