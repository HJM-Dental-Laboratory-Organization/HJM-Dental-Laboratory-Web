const fc = require('fast-check');
const InvitationService = require('./invitation.service');
const InvitationRepository = require('./invitation.repository');
const { createPool, closePool } = require('../../shared/database/connection');
const logger = require('../../shared/utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../../shared/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('Invitation - Property-Based Tests', () => {
  let pool;
  let invitationService;
  let invitationRepository;

  // Increase timeout for property-based tests
  jest.setTimeout(60000);

  beforeAll(async () => {
    pool = createPool();
    invitationService = new InvitationService();
    invitationRepository = new InvitationRepository();
  });

  afterAll(async () => {
    await closePool();
  });

  beforeEach(async () => {
    // Clean up test data
    await pool.execute('DELETE FROM invitation WHERE email LIKE ?', ['%@test-property.com']);
  });

  describe('Property 7: Invitation Code Validation', () => {
    /**
     * Property: For any registration attempt, if the invitation code is invalid, 
     * expired, or already accepted, the registration should be rejected.
     * 
     * **Validates: Requirements 3.2, 11.5**
     */

    it('should reject invalid invitation tokens', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 10, maxLength: 20 }),
          async (invalidToken) => {
            // Property: Invalid token should return valid: false
            const result = await invitationService.validateInvitation(invalidToken);
            expect(result.valid).toBe(false);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject expired invitation tokens', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress().map(email => `expired-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
          async (email) => {
            // Create expired invitation
            const token = invitationService.generateUniqueToken();
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() - 1); // Expired yesterday

            await pool.execute(
              'INSERT INTO invitation (email, token, status, expiresAt) VALUES (?, ?, ?, ?)',
              [email, token, 'pending', expiresAt]
            );

            // Property: Expired token should return valid: false
            const result = await invitationService.validateInvitation(token);
            expect(result.valid).toBe(false);
            expect(result.reason).toContain('expired');
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should reject already accepted invitation tokens', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress().map(email => `accepted-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
          async (email) => {
            // Create accepted invitation
            const token = invitationService.generateUniqueToken();
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);

            await pool.execute(
              'INSERT INTO invitation (email, token, status, expiresAt) VALUES (?, ?, ?, ?)',
              [email, token, 'accepted', expiresAt]
            );

            // Property: Accepted token should return valid: false
            const result = await invitationService.validateInvitation(token);
            expect(result.valid).toBe(false);
          }
        ),
        { numRuns: 20 }
      );
    });

    it('should accept valid pending invitation tokens', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress().map(email => `valid-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
          async (email) => {
            // Create valid invitation
            const token = invitationService.generateUniqueToken();
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);

            await pool.execute(
              'INSERT INTO invitation (email, token, status, expiresAt) VALUES (?, ?, ?, ?)',
              [email, token, 'pending', expiresAt]
            );

            // Property: Valid token should return valid: true
            const result = await invitationService.validateInvitation(token);
            expect(result.valid).toBe(true);
            expect(result.invitation).toBeDefined();
            expect(result.invitation.email).toBe(email);
            expect(result.invitation.token).toBe(token);
          }
        ),
        { numRuns: 20 }
      );
    });
  });

  describe('Property 9: Invitation Status Transition', () => {
    /**
     * Property: For any invitation, once marked as accepted, it cannot be used again 
     * and its status should remain 'accepted'.
     * 
     * **Validates: Requirements 11.4, 11.5**
     */

    it('should prevent reuse of accepted invitations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress().map(email => `transition-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
          async (email) => {
            // Create invitation
            const invitation = await invitationService.createInvitation(email);

            // Mark as accepted
            await invitationService.markAsAccepted(invitation.invitationID);

            // Property: Attempting to mark as accepted again should fail
            await expect(
              invitationService.markAsAccepted(invitation.invitationID)
            ).rejects.toThrow();

            // Property: Status should remain 'accepted'
            const updatedInvitation = await invitationRepository.findById(invitation.invitationID);
            expect(updatedInvitation.status).toBe('accepted');

            // Property: Validation should fail
            const validationResult = await invitationService.validateInvitation(invitation.token);
            expect(validationResult.valid).toBe(false);
          }
        ),
        { numRuns: 20 }
      );
    });
  });

  describe('Property 30: Invitation Code Generation', () => {
    /**
     * Property: For any invitation created, the generated token should be unique, 
     * at least 10 characters long, and contain only valid characters.
     * 
     * **Validates: Requirement 11.2**
     */

    it('should generate unique tokens with minimum length', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.emailAddress().map((email, idx) => `tokengen-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
            { minLength: 5, maxLength: 10 }
          ),
          async (emails) => {
            const tokens = new Set();

            for (const email of emails) {
              const invitation = await invitationService.createInvitation(email);

              // Property: Token should be at least 10 characters
              expect(invitation.token.length).toBeGreaterThanOrEqual(10);

              // Property: Token should be unique
              expect(tokens.has(invitation.token)).toBe(false);
              tokens.add(invitation.token);

              // Property: Token should contain only valid hex characters (uppercase)
              expect(invitation.token).toMatch(/^[0-9A-F]+$/);
            }
          }
        ),
        { numRuns: 10 }
      );
    });
  });

  describe('Property 31: Invitation Status Enum Validation', () => {
    /**
     * Property: For any invitation, the status field should only accept valid enum 
     * values: 'pending', 'accepted', 'expired', 'declined'.
     * 
     * **Validates: Requirement 4.1**
     */

    it('should only allow valid status values', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `status-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
            status: fc.constantFrom('pending', 'accepted', 'expired', 'declined')
          }),
          async (data) => {
            // Create invitation
            const token = invitationService.generateUniqueToken();
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);

            const [result] = await pool.execute(
              'INSERT INTO invitation (email, token, status, expiresAt) VALUES (?, ?, ?, ?)',
              [data.email, token, data.status, expiresAt]
            );

            // Property: Valid status should be stored correctly
            const invitation = await invitationRepository.findById(result.insertId);
            expect(invitation.status).toBe(data.status);
            expect(['pending', 'accepted', 'expired', 'declined']).toContain(invitation.status);
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should reject invalid status values', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `invalid-status-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
            status: fc.string({ minLength: 5, maxLength: 20 }).filter(s => 
              !['pending', 'accepted', 'expired', 'declined'].includes(s) && 
              !/^\d+$/.test(s) // Exclude pure numeric strings
            )
          }),
          async (data) => {
            // Property: Invalid status should be rejected by database constraint
            const token = invitationService.generateUniqueToken();
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);

            await expect(
              pool.execute(
                'INSERT INTO invitation (email, token, status, expiresAt) VALUES (?, ?, ?, ?)',
                [data.email, token, data.status, expiresAt]
              )
            ).rejects.toThrow();
          }
        ),
        { numRuns: 20 }
      );
    });
  });

  describe('Property: Invitation Expiration', () => {
    /**
     * Property: For any invitation created, it should expire after 7 days by default.
     * 
     * **Validates: Requirement 11.3**
     */

    it('should set expiration to 7 days from creation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress().map(email => `expiry-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
          async (email) => {
            const beforeCreation = new Date();
            const invitation = await invitationService.createInvitation(email);
            const afterCreation = new Date();

            // Property: Expiration should be 7 days from creation
            const expiresAt = new Date(invitation.expiresAt);
            const expectedMinExpiry = new Date(beforeCreation);
            expectedMinExpiry.setDate(expectedMinExpiry.getDate() + 7);
            const expectedMaxExpiry = new Date(afterCreation);
            expectedMaxExpiry.setDate(expectedMaxExpiry.getDate() + 7);

            expect(expiresAt.getTime()).toBeGreaterThanOrEqual(expectedMinExpiry.getTime() - 1000);
            expect(expiresAt.getTime()).toBeLessThanOrEqual(expectedMaxExpiry.getTime() + 1000);
          }
        ),
        { numRuns: 20 }
      );
    });
  });
});
