const fc = require('fast-check');
const ClinicService = require('./clinic.service');
const ClinicRepository = require('./clinic.repository');
const { createPool, closePool } = require('../../shared/database/connection');
const logger = require('../../shared/utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../../shared/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('Clinic - Property-Based Tests', () => {
  let pool;
  let clinicService;
  let clinicRepository;

  // Increase timeout for property-based tests
  jest.setTimeout(60000);

  beforeAll(async () => {
    pool = createPool();
    clinicService = new ClinicService();
    clinicRepository = new ClinicRepository();
  });

  afterAll(async () => {
    await closePool();
  });

  beforeEach(async () => {
    // Clean up test data
    await pool.execute('DELETE FROM clinic WHERE clinicName LIKE ?', ['test-clinic-%']);
    await pool.execute('DELETE FROM client WHERE clientName LIKE ?', ['test-client-%']);
  });

  describe('Property 48: Clinic Name Length Validation', () => {
    /**
     * Property: For any clinic creation or update, if the clinic name is not between 
     * 2-100 characters, the operation should be rejected.
     * 
     * **Validates: Requirement 25.2**
     */

    it('should reject clinic names shorter than 2 characters', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 0, maxLength: 1 }),
          async (name) => {
            // Property: Creating clinic with name < 2 characters should be rejected
            // Note: Validation happens at controller level via Zod schema
            // Service level assumes data is already validated
            // Testing that empty/short names fail at validation
            const { createClinicSchema } = require('./clinic.validator');
            expect(() => createClinicSchema.parse({ name, address: 'Test' })).toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject clinic names longer than 100 characters', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 101, maxLength: 200 })
            .filter(name => name.trim().length > 100), // Ensure it's still long after trimming
          async (name) => {
            // Property: Creating clinic with name > 100 characters should be rejected
            // Note: Validation happens at controller level via Zod schema
            const { createClinicSchema } = require('./clinic.validator');
            expect(() => createClinicSchema.parse({ name, address: 'Test' })).toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should accept clinic names between 2-100 characters', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `clinic-${Date.now()}-${Math.random().toString(36).substring(7)}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (name) => {
            // Ensure name is valid length after processing
            if (name.length < 2) {
              return; // Skip invalid generated data
            }

            // Property: Creating clinic with valid name length should succeed
            const clinic = await clinicService.createClinic({ 
              name: name.trim(), 
              address: 'Test Address' 
            });

            expect(clinic).toBeDefined();
            expect(clinic.clinicID).toBeDefined();
            expect(clinic.clinicName).toBe(name.trim());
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
            fc.string({ minLength: 101, maxLength: 200 }).filter(s => s.trim().length > 100)
          ),
          async (invalidName) => {
            // Property: Updating with invalid name should be rejected at validation level
            const { updateClinicSchema } = require('./clinic.validator');
            expect(() => updateClinicSchema.parse({ name: invalidName })).toThrow();
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Property 18: Referential Integrity on Deletion', () => {
    /**
     * Property: For any deletion attempt on a record with dependent records (clinic 
     * with clients), the deletion should either be prevented or cascade appropriately.
     * 
     * **Validates: Requirements 25.7**
     */

    it('should prevent deletion of clinic with dependent clients', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clinicName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `clinic-${Date.now()}-${Math.random().toString(36).substring(7)}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `client-${Date.now()}-${Math.random().toString(36).substring(7)}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            address: fc.string({ minLength: 0, maxLength: 100 })
          }),
          async ({ clinicName, clientName, address }) => {
            // Ensure names are valid length after processing
            if (clinicName.length < 2 || clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create clinic
            const clinic = await clinicService.createClinic({ 
              name: clinicName.trim(), 
              address: address.trim() 
            });

            // Create dependent client
            await pool.execute(
              'INSERT INTO client (clinicID, clientName, contactInfo) VALUES (?, ?, ?)',
              [clinic.clinicID, clientName.trim(), 'Test Contact']
            );

            // Property: Deleting clinic with dependent clients should be rejected
            await expect(
              clinicService.deleteClinic(clinic.clinicID)
            ).rejects.toThrow(/associated clients/i);

            // Property: Clinic should still exist after failed deletion
            const stillExists = await clinicRepository.findById(clinic.clinicID);
            expect(stillExists).toBeDefined();
            expect(stillExists.clinicID).toBe(clinic.clinicID);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should allow deletion of clinic without dependent clients', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 2, maxLength: 30 })
            .map(name => `clinic-${Date.now()}-${Math.random().toString(36).substring(7)}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
          async (clinicName) => {
            // Ensure name is valid length after processing
            if (clinicName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create clinic
            const clinic = await clinicService.createClinic({ 
              name: clinicName.trim(), 
              address: 'Test Address' 
            });

            // Property: Deleting clinic without dependent clients should succeed
            const success = await clinicService.deleteClinic(clinic.clinicID);
            expect(success).toBe(true);

            // Property: Clinic should no longer exist
            const shouldNotExist = await clinicRepository.findById(clinic.clinicID);
            expect(shouldNotExist).toBeNull();
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should maintain referential integrity after client deletion', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            clinicName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `clinic-${Date.now()}-${Math.random().toString(36).substring(7)}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`),
            clientName: fc.string({ minLength: 2, maxLength: 30 })
              .map(name => `client-${Date.now()}-${Math.random().toString(36).substring(7)}-${name.substring(0, 15).replace(/[^a-zA-Z0-9]/g, '')}`)
          }),
          async ({ clinicName, clientName }) => {
            // Ensure names are valid length after processing
            if (clinicName.length < 2 || clientName.length < 2) {
              return; // Skip invalid generated data
            }

            // Create clinic
            const clinic = await clinicService.createClinic({ 
              name: clinicName.trim(), 
              address: 'Test Address' 
            });

            // Create dependent client
            const [result] = await pool.execute(
              'INSERT INTO client (clinicID, clientName, contactInfo) VALUES (?, ?, ?)',
              [clinic.clinicID, clientName.trim(), 'Test Contact']
            );
            const clientID = result.insertId;

            // Property: Cannot delete clinic while client exists
            await expect(
              clinicService.deleteClinic(clinic.clinicID)
            ).rejects.toThrow(/associated clients/i);

            // Delete the client
            await pool.execute('DELETE FROM client WHERE clientID = ?', [clientID]);

            // Property: Can now delete clinic after client is removed
            const success = await clinicService.deleteClinic(clinic.clinicID);
            expect(success).toBe(true);

            // Property: Clinic should no longer exist
            const shouldNotExist = await clinicRepository.findById(clinic.clinicID);
            expect(shouldNotExist).toBeNull();
          }
        ),
        { numRuns: 10 }
      );
    }, 60000);
  });
});
