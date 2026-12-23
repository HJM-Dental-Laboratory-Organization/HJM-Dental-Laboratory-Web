const fc = require('fast-check');
const PaymentService = require('./payment.service');
const PaymentRepository = require('./payment.repository');
const JobOrderRepository = require('../jobOrders/jobOrder.repository');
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

describe('Payment - Property-Based Tests', () => {
  let pool;
  let paymentService;
  let paymentRepository;
  let jobOrderRepository;
  let clientRepository;

  // Increase timeout for property-based tests
  jest.setTimeout(60000);

  beforeAll(async () => {
    pool = createPool();
    paymentService = new PaymentService();
    paymentRepository = new PaymentRepository();
    jobOrderRepository = new JobOrderRepository();
    clientRepository = new ClientRepository();
  });

  const cleanupTestPaymentData = async () => {
    await pool.execute(
      'DELETE FROM payment WHERE billingID IN (SELECT billingID FROM billing WHERE jobOrderID IN (SELECT jobOrderID FROM joborder WHERE clientID IN (SELECT clientID FROM client WHERE clientName LIKE ?)))',
      ['test-payment-client-%']
    );
    await pool.execute(
      'DELETE FROM billing WHERE jobOrderID IN (SELECT jobOrderID FROM joborder WHERE clientID IN (SELECT clientID FROM client WHERE clientName LIKE ?))',
      ['test-payment-client-%']
    );
    await pool.execute(
      'DELETE FROM joborder WHERE clientID IN (SELECT clientID FROM client WHERE clientName LIKE ?)',
      ['test-payment-client-%']
    );
    await pool.execute('DELETE FROM client WHERE clientName LIKE ?', ['test-payment-client-%']);
  };

  afterAll(async () => {
    await cleanupTestPaymentData();
    await closePool();
  });

  beforeEach(async () => {
    await cleanupTestPaymentData();
  });

  describe('Property 28: Payment Amount Validation', () => {
    /**
     * Property: For any payment creation or update, the amount must be a positive number.
     * If the amount is zero, negative, or not a number, the operation should be rejected.
     *
     * **Validates: Requirements 10.2, 10.3**
     */

    it('should reject payment creation with zero amount', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Property: Payment with zero amount should be rejected at validation level
            const { createPaymentSchema } = require('./payment.validator');
            expect(() => createPaymentSchema.parse({
              jobOrderID: jobOrder.jobOrderID,
              amount: 0
            })).toThrow(/Amount must be positive/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject payment creation with negative amount', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            negativeAmount: fc.integer({ min: -1000, max: -1 })
          }),
          async ({ clientName, negativeAmount }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Property: Payment with negative amount should be rejected at validation level
            const { createPaymentSchema } = require('./payment.validator');
            expect(() => createPaymentSchema.parse({
              jobOrderID: jobOrder.jobOrderID,
              amount: negativeAmount
            })).toThrow(/Amount must be positive/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should accept payment creation with positive amount', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            positiveAmount: fc.integer({ min: 1, max: 1000000 })
          }),
          async ({ clientName, positiveAmount }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Property: Payment with positive amount should be accepted
            const payment = await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: positiveAmount
            });

            expect(payment).toBeDefined();
            expect(payment.paymentID).toBeDefined();
            expect(payment.amount).toBe(positiveAmount);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should accept payment update with positive amount', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            initialAmount: fc.integer({ min: 1, max: 500000 }),
            updatedAmount: fc.integer({ min: 1, max: 500000 })
          }),
          async ({ clientName, initialAmount, updatedAmount }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Create payment
            const payment = await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: initialAmount
            });

            // Property: Updating payment with positive amount should succeed
            const updatedPayment = await paymentService.updatePaymentStatus(payment.paymentID, {
              amount: updatedAmount
            });

            expect(updatedPayment.amount).toBe(updatedAmount);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject payment update with zero or negative amount', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            invalidAmount: fc.integer({ min: -1000, max: 0 })
          }),
          async ({ clientName, invalidAmount }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Create payment
            const payment = await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: 100
            });

            // Property: Updating payment with invalid amount should be rejected at validation level
            const { updatePaymentSchema } = require('./payment.validator');
            expect(() => updatePaymentSchema.parse({
              amount: invalidAmount
            })).toThrow(/Amount must be positive/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 29: Payment Status Enum Validation', () => {
    /**
     * Property: For any payment creation or update, the status must be one of
     * the valid enum values: pending, completed, failed, refunded.
     * Any other status value should be rejected.
     *
     * **Validates: Requirements 10.3**
     */

    it('should reject invalid payment status values', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 20 })
            .filter(s => !['pending', 'completed', 'failed', 'refunded'].includes(s)),
          async (invalidStatus) => {
            // Property: Invalid status should be rejected at validation level
            const { createPaymentSchema } = require('./payment.validator');
            expect(() => createPaymentSchema.parse({
              jobOrderID: 1,
              amount: 100,
              status: invalidStatus
            })).toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should accept all valid payment status values', async () => {
      const validStatuses = ['pending', 'completed', 'failed', 'refunded'];

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            status: fc.constantFrom(...validStatuses)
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

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Property: All valid statuses should be accepted
            const payment = await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: 100,
              status: status
            });

            expect(payment.status).toBe(status);
          }
        ),
        { numRuns: 30 }
      );
    }, 60000);

    it('should default to pending status when not provided', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Property: Creating payment without status should default to 'pending'
            const payment = await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: 100
              // Note: status not provided
            });

            expect(payment.status).toBe('pending');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should accept status updates to all valid values', async () => {
      const validStatuses = ['pending', 'completed', 'failed', 'refunded'];

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            newStatus: fc.constantFrom(...validStatuses)
          }),
          async ({ clientName, newStatus }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Create payment
            const payment = await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: 100
            });

            // Property: Updating payment to any valid status should succeed
            const updatedPayment = await paymentService.updatePaymentStatus(payment.paymentID, {
              status: newStatus
            });

            expect(updatedPayment.status).toBe(newStatus);
          }
        ),
        { numRuns: 30 }
      );
    }, 60000);
  });

  describe('Property 23: Activity Logging for Operations', () => {
    /**
     * Property: For any payment operation (create, update), an activity log entry
     * should be created with the operation details. The log should contain
     * the operation type, timestamp, and relevant entity information.
     *
     * **Validates: Requirements 10.6, 26.2**
     */

    it('should log payment creation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            amount: fc.integer({ min: 1, max: 100000 })
          }),
          async ({ clientName, amount }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Clear logger mock
            logger.info.mockClear();

            // Property: Creating payment should log the operation
            const payment = await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: amount
            });

            // Verify logger was called with payment creation info
            expect(logger.info).toHaveBeenCalledWith(
              'Payment created',
              expect.objectContaining({
                paymentId: payment.paymentID,
                jobOrderId: jobOrder.jobOrderID,
                amount: amount,
                status: 'pending'
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should log payment updates', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            newStatus: fc.constantFrom('completed', 'failed', 'refunded')
          }),
          async ({ clientName, newStatus }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and job order
            const client = await clientRepository.create({
              clientName: clientName.trim()
            });

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Create payment
            const payment = await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: 100
            });

            // Clear logger mock
            logger.info.mockClear();

            // Property: Updating payment should log the operation
            await paymentService.updatePaymentStatus(payment.paymentID, {
              status: newStatus
            });

            // Verify logger was called with payment update info
            expect(logger.info).toHaveBeenCalledWith(
              'Payment updated',
              expect.objectContaining({
                paymentId: payment.paymentID,
                updateData: expect.objectContaining({
                  status: newStatus
                })
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should log errors during payment operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 10000, max: 99999 }),
          async (nonExistentJobOrderID) => {
            // Clear logger mock
            logger.error.mockClear();

            // Property: Failed payment creation should log the error
            try {
              await paymentService.createPayment({
                jobOrderID: nonExistentJobOrderID,
                amount: 100
              });
            } catch (error) {
              // Expected to fail
            }

            // Verify logger was called with error info
            expect(logger.error).toHaveBeenCalledWith(
              'Create payment error',
              expect.objectContaining({
                paymentData: expect.any(Object)
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should log payment retrieval operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `test-payment-client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            status: fc.constantFrom('pending', 'completed', 'failed', 'refunded')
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

            const jobOrder = await jobOrderRepository.create({
              clientID: client.clientID,
              patientName: 'Test Patient',
              dateAdded: new Date()
            });

            // Create payment
            await paymentService.createPayment({
              jobOrderID: jobOrder.jobOrderID,
              amount: 100,
              status: status
            });

            // Clear logger mock
            logger.info.mockClear();

            // Property: Retrieving payments should log the operation
            const payments = await paymentService.getPayments({
              status: status
            });

            // Verify logger was called with retrieval info
            expect(logger.info).toHaveBeenCalledWith(
              'Retrieved payments',
              expect.objectContaining({
                count: expect.any(Number),
                filters: expect.objectContaining({
                  status: status
                })
              })
            );

            expect(payments.length).toBeGreaterThan(0);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });
});
