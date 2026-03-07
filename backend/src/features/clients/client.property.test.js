const fc = require('fast-check');
const ClientService = require('./client.service');
const ClientRepository = require('./client.repository');
const ClinicRepository = require('../clinics/clinic.repository');
const { createPool, closePool } = require('../../shared/database/connection');
const logger = require('../../shared/utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../../shared/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('Client - Property-Based Tests', () => {
  let pool;
  let clientService;
  let clientRepository;
  let clinicRepository;

  // Increase timeout for property-based tests
  jest.setTimeout(60000);

  beforeAll(async () => {
    pool = createPool();
    clientService = new ClientService();
    clientRepository = new ClientRepository();
    clinicRepository = new ClinicRepository();
  });

  afterAll(async () => {
    await closePool();
  });

  beforeEach(async () => {
    // Clean up test data
    await pool.execute('DELETE FROM joborder WHERE clientID IN (SELECT clientID FROM client WHERE clientName LIKE ?)', ['test-client-%']);
    await pool.execute('DELETE FROM client WHERE clientName LIKE ?', ['test-client-%']);
    await pool.execute('DELETE FROM clinic WHERE clinicName LIKE ?', ['test-clinic-%']);
  });

  describe('Property 14: Foreign Key Validation', () => {
    /**
     * Property: For any client creation or update, if a clinic ID is provided, 
     * the clinic must exist in the database. If the clinic does not exist, 
     * the operation should be rejected.
     * 
     * **Validates: Requirements 4.6, 5.1, 5.2**
     */

    it('should reject client creation with non-existent clinic ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 50 })
              .map(name => `test-client-${Date.now()}-${name.substring(0, 30)}`),
            clinicID: fc.integer({ min: 10000, max: 99999 })
          }),
          async ({ clientName, clinicID }) => {
            // Property: Creating client with non-existent clinic should be rejected
            await expect(
              clientService.createClient({
                clientName,
                clinicID
              })
            ).rejects.toThrow(/Clinic not found/i);
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should accept client creation with valid clinic ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clinicName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `clinic-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`)
          }),
          async ({ clinicName, clientName }) => {
            // Ensure names are valid length after processing
            if (clinicName.length < 2 || clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create clinic first using service
            const clinic = await clinicRepository.create({
              clinicName: clinicName.trim(),
              clinicAddress: 'Test Address'
            });

            // Property: Creating client with valid clinic should succeed
            const client = await clientService.createClient({
              clientName: clientName.trim(),
              clinicID: clinic.clinicID
            });

            expect(client).toBeDefined();
            expect(client.clientID).toBeDefined();
            expect(client.clinicID).toBe(clinic.clinicID);
            expect(client.clientName).toBe(clientName.trim());
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should accept client creation without clinic ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clientName) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Property: Creating client without clinic ID should succeed
            const client = await clientService.createClient({
              clientName: clientName.trim()
            });

            expect(client).toBeDefined();
            expect(client.clientID).toBeDefined();
            expect(client.clientName).toBe(clientName.trim());
            expect(client.clinicID).toBeNull();
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject client update with non-existent clinic ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 40 })
              .map(name => `test-client-${name.substring(0, 20).trim()}`),
            invalidClinicID: fc.integer({ min: 10000, max: 99999 })
          }),
          async ({ clientName, invalidClinicID }) => {
            // Create client first
            const client = await clientService.createClient({
              clientName
            });

            // Property: Updating client with non-existent clinic should be rejected
            await expect(
              clientService.updateClient(client.clientID, {
                clinicID: invalidClinicID
              })
            ).rejects.toThrow(/Clinic not found/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should accept client update with valid clinic ID', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            clinicName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `clinic-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`)
          }),
          async ({ clientName, clinicName }) => {
            // Ensure names are valid length after processing
            if (clinicName.length < 2 || clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client and clinic
            const client = await clientService.createClient({
              clientName: clientName.trim()
            });

            const clinic = await clinicRepository.create({
              clinicName: clinicName.trim(),
              clinicAddress: 'Test Address'
            });

            // Property: Updating client with valid clinic should succeed
            const updatedClient = await clientService.updateClient(client.clientID, {
              clinicID: clinic.clinicID
            });

            expect(updatedClient).toBeDefined();
            expect(updatedClient.clinicID).toBe(clinic.clinicID);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 16: Client Name Length Validation', () => {
    /**
     * Property: For any client creation or update, if the client name is not 
     * between 2-50 characters, the operation should be rejected.
     * 
     * **Validates: Requirements 5.1, 5.2**
     */

    it('should reject client names shorter than 2 characters', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 0, maxLength: 1 }),
          async (name) => {
            // Property: Creating client with name < 2 characters should be rejected
            // Note: Validation happens at controller level via Zod schema
            // Service level assumes data is already validated
            const { createClientSchema } = require('./client.validator');
            expect(() => createClientSchema.parse({ clientName: name })).toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject client names longer than 50 characters', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 51, maxLength: 150 })
            .filter(name => name.trim().length > 50), // Ensure it's still long after trimming
          async (name) => {
            // Property: Creating client with name > 50 characters should be rejected
            const { createClientSchema } = require('./client.validator');
            expect(() => createClientSchema.parse({ clientName: name })).toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should accept client names between 2-50 characters', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 40 })
            .map(name => `test-${name.substring(0, 30).trim()}`),
          async (name) => {
            // Property: Creating client with valid name length should succeed
            const client = await clientService.createClient({
              clientName: name
            });

            expect(client).toBeDefined();
            expect(client.clientID).toBeDefined();
            expect(client.clientName).toBe(name);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject update with invalid name length', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.oneof(
            fc.string({ minLength: 0, maxLength: 1 }),
            fc.string({ minLength: 51, maxLength: 150 })
          ),
          async (invalidName) => {
            // Property: Updating with invalid name should be rejected at validation level
            const { updateClientSchema } = require('./client.validator');
            expect(() => updateClientSchema.parse({ clientName: invalidName })).toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should trim whitespace from client names', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (baseName) => {
            // Ensure name is valid length after processing
            if (baseName.length < 2) {
              return; // Skip invalid generated data
            }

            // Property: Client names with leading/trailing whitespace should be trimmed
            const paddedName = `  ${baseName}  `;
            const client = await clientService.createClient({
              clientName: paddedName
            });

            // The stored name should be trimmed
            expect(client.clientName).toBe(baseName);
            expect(client.clientName).not.toContain('  ');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 18: Referential Integrity on Deletion', () => {
    /**
     * Property: For any deletion attempt on a record with dependent records (client 
     * with job orders), the deletion should be prevented to maintain referential integrity.
     * 
     * **Validates: Requirements 5.7**
     */

    it('should prevent deletion of client with dependent job orders', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            patientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `patient-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`)
          }),
          async ({ clientName, patientName }) => {
            // Ensure names are valid length after processing
            if (clientName.length < 2 || patientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientService.createClient({
              clientName: clientName.trim()
            });

            // Create dependent job order
            await pool.execute(
              'INSERT INTO joborder (clientID, patientName, dateAdded, jobOrderStatus) VALUES (?, ?, ?, ?)',
              [client.clientID, patientName.trim(), new Date(), 'new']
            );

            // Property: Deleting client with dependent job orders should be rejected
            await expect(
              clientService.deleteClient(client.clientID)
            ).rejects.toThrow(/associated job orders/i);

            // Property: Client should still exist after failed deletion
            const stillExists = await clientRepository.findById(client.clientID);
            expect(stillExists).toBeDefined();
            expect(stillExists.clientID).toBe(client.clientID);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should allow deletion of client without dependent job orders', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 40 })
            .map(name => `test-client-${name.substring(0, 20).trim()}`),
          async (clientName) => {
            // Create client
            const client = await clientService.createClient({
              clientName
            });

            // Property: Deleting client without dependent job orders should succeed
            const success = await clientService.deleteClient(client.clientID);
            expect(success).toBe(true);

            // Property: Client should no longer exist
            const shouldNotExist = await clientRepository.findById(client.clientID);
            expect(shouldNotExist).toBeNull();
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should maintain referential integrity after job order deletion', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            patientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `patient-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`)
          }),
          async ({ clientName, patientName }) => {
            // Ensure names are valid length after processing
            if (clientName.length < 2 || patientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientService.createClient({
              clientName: clientName.trim()
            });

            // Create dependent job order
            const [result] = await pool.execute(
              'INSERT INTO joborder (clientID, patientName, dateAdded, jobOrderStatus) VALUES (?, ?, ?, ?)',
              [client.clientID, patientName.trim(), new Date(), 'new']
            );
            const jobOrderID = result.insertId;

            // Property: Cannot delete client while job order exists
            await expect(
              clientService.deleteClient(client.clientID)
            ).rejects.toThrow(/associated job orders/i);

            // Delete the job order
            await pool.execute('DELETE FROM joborder WHERE jobOrderID = ?', [jobOrderID]);

            // Property: Can now delete client after job order is removed
            const success = await clientService.deleteClient(client.clientID);
            expect(success).toBe(true);

            // Property: Client should no longer exist
            const shouldNotExist = await clientRepository.findById(client.clientID);
            expect(shouldNotExist).toBeNull();
          }
        ),
        { numRuns: 10 }
      );
    }, 60000);

    it('should handle multiple dependent job orders correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `client-${Date.now()}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            jobOrderCount: fc.integer({ min: 2, max: 5 })
          }),
          async ({ clientName, jobOrderCount }) => {
            // Ensure name is valid length after processing
            if (clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create client
            const client = await clientService.createClient({
              clientName: clientName.trim()
            });

            // Create multiple dependent job orders
            const jobOrderIDs = [];
            for (let i = 0; i < jobOrderCount; i++) {
              const [result] = await pool.execute(
                'INSERT INTO joborder (clientID, patientName, dateAdded, jobOrderStatus) VALUES (?, ?, ?, ?)',
                [client.clientID, `patient-${i}`, new Date(), 'new']
              );
              jobOrderIDs.push(result.insertId);
            }

            // Property: Cannot delete client with multiple job orders
            await expect(
              clientService.deleteClient(client.clientID)
            ).rejects.toThrow(/associated job orders/i);

            // Delete all job orders
            for (const jobOrderID of jobOrderIDs) {
              await pool.execute('DELETE FROM joborder WHERE jobOrderID = ?', [jobOrderID]);
            }

            // Property: Can delete client after all job orders are removed
            const success = await clientService.deleteClient(client.clientID);
            expect(success).toBe(true);

            // Property: Client should no longer exist
            const shouldNotExist = await clientRepository.findById(client.clientID);
            expect(shouldNotExist).toBeNull();
          }
        ),
        { numRuns: 10 }
      );
    }, 60000);
  });
});
