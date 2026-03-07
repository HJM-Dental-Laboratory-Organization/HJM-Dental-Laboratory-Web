const fc = require('fast-check');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AuthService = require('./auth.service');
const AuthRepository = require('./auth.repository');
const { createPool, closePool } = require('../../shared/database/connection');
const logger = require('../../shared/utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../../shared/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('Authentication - Property-Based Tests', () => {
  let pool;
  let authService;
  let authRepository;

  // Increase timeout for property-based tests
  jest.setTimeout(60000);

  beforeAll(async () => {
    // Set test environment variables
    process.env.JWT_SECRET = 'test-secret-key-for-property-tests';
    process.env.JWT_EXPIRES_IN = '7d';
    
    pool = createPool();
    authService = new AuthService();
    authRepository = new AuthRepository();
  });

  afterAll(async () => {
    await closePool();
  });

  beforeEach(async () => {
    // Clean up test data
    await pool.execute('DELETE FROM user WHERE email LIKE ?', ['%@test-property.com']);
    await pool.execute('DELETE FROM invitation WHERE email LIKE ?', ['%@test-property.com']);
    await pool.execute('DELETE FROM password_reset WHERE userID IN (SELECT userID FROM user WHERE email LIKE ?)', ['%@test-property.com']);
  });

  describe('Property 1: JWT Token Round Trip', () => {
    /**
     * Property: For any valid user credentials (email and password), authenticating 
     * should return a JWT token that, when verified, contains the original user claims 
     * (userID, email, role).
     * 
     * **Validates: Requirements 2.1, 2.5**
     */

    it('should generate JWT token that decodes to original user data', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `jwt-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            role: fc.constantFrom('admin', 'staff', 'technician')
          }),
          async (userData) => {
            // Create user directly in database with unique username
            const password_hash = await bcrypt.hash(userData.password, 10);
            const username = `u${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 50);
            
            const [result] = await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, userData.email, password_hash, userData.fullName, userData.role, 'active']
            );
            
            const userID = result.insertId;

            // Login to get token
            const loginResult = await authService.login(userData.email, userData.password);

            // Property: Token should be returned
            expect(loginResult.token).toBeDefined();
            expect(typeof loginResult.token).toBe('string');

            // Property: Token should decode to original user data
            const decoded = jwt.verify(loginResult.token, process.env.JWT_SECRET);
            expect(decoded.userID).toBe(userID);
            expect(decoded.email).toBe(userData.email);
            expect(decoded.role).toBe(userData.role);

            // Property: User object should match
            expect(loginResult.user.userID).toBe(userID);
            expect(loginResult.user.email).toBe(userData.email);
            expect(loginResult.user.role).toBe(userData.role);
          }
        ),
        { numRuns: 20 }
      );
    }, 120000);
  });

  describe('Property 2: Invalid Credentials Rejection', () => {
    /**
     * Property: For any invalid credentials (wrong password, non-existent email, or 
     * non-active account), authentication attempts should be rejected with a generic 
     * error message.
     * 
     * **Validates: Requirements 2.2, 2.3**
     */

    it('should reject login with wrong password', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `wrong-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
            correctPassword: fc.string({ minLength: 8, maxLength: 20 }),
            wrongPassword: fc.string({ minLength: 8, maxLength: 20 })
          }).filter(({ correctPassword, wrongPassword }) => correctPassword !== wrongPassword),
          async ({ email, correctPassword, wrongPassword }) => {
            // Create user with correct password and unique username
            const password_hash = await bcrypt.hash(correctPassword, 10);
            const username = `u${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 50);
            
            await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, 'Test User', 'staff', 'active']
            );

            // Property: Login with wrong password should be rejected
            await expect(
              authService.login(email, wrongPassword)
            ).rejects.toThrow('Invalid credentials');
          }
        ),
        { numRuns: 20 }
      );
    }, 120000);

    it('should reject login with non-existent email', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress().map(email => `nonexistent-${email.split('@')[0]}@test-property.com`),
          fc.string({ minLength: 8, maxLength: 20 }),
          async (email, password) => {
            // Property: Login with non-existent email should be rejected
            await expect(
              authService.login(email, password)
            ).rejects.toThrow('Invalid credentials');
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should reject login for non-active accounts', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `inactive-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            status: fc.constantFrom('inactive', 'suspended')
          }),
          async ({ email, password, status }) => {
            // Create user with non-active status and unique username
            const password_hash = await bcrypt.hash(password, 10);
            const username = `u${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 50);
            
            await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, 'Test User', 'staff', status]
            );

            // Property: Login with non-active account should be rejected
            await expect(
              authService.login(email, password)
            ).rejects.toThrow('Account is not active');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 3: Password Hashing Security', () => {
    /**
     * Property: For any password stored in the system, it should be hashed using 
     * bcrypt with minimum 10 rounds, and the original password should never be 
     * recoverable from the hash.
     * 
     * **Validates: Requirements 2.4, 9.6**
     */

    it('should hash passwords with bcrypt and verify correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 8, maxLength: 100 }),
          async (password) => {
            // Hash password
            const hash = await bcrypt.hash(password, 10);

            // Property: Hash should be different from original password
            expect(hash).not.toBe(password);

            // Property: Hash should be a string
            expect(typeof hash).toBe('string');

            // Property: Hash should start with bcrypt identifier
            expect(hash).toMatch(/^\$2[aby]\$/);

            // Property: Original password should verify against hash
            const isValid = await bcrypt.compare(password, hash);
            expect(isValid).toBe(true);

            // Property: Wrong password should not verify
            const wrongPassword = password + 'wrong';
            const isInvalid = await bcrypt.compare(wrongPassword, hash);
            expect(isInvalid).toBe(false);
          }
        ),
        { numRuns: 100 }
      );
    });

    it('should produce different hashes for same password (salt)', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 8, maxLength: 50 }),
          async (password) => {
            // Hash same password twice
            const hash1 = await bcrypt.hash(password, 10);
            const hash2 = await bcrypt.hash(password, 10);

            // Property: Hashes should be different (due to salt)
            expect(hash1).not.toBe(hash2);

            // Property: Both hashes should verify the original password
            expect(await bcrypt.compare(password, hash1)).toBe(true);
            expect(await bcrypt.compare(password, hash2)).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });
  });

  describe('Property 6: Password Hash Exposure Prevention', () => {
    /**
     * Property: For any API response containing user data, the response should never 
     * include the password_hash field.
     * 
     * **Validates: Requirements 2.9, 8.7**
     */

    it('should never return password_hash in login response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `login-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
            password: fc.string({ minLength: 8, maxLength: 20 })
          }),
          async ({ email, password }) => {
            // Create user with unique username
            const password_hash = await bcrypt.hash(password, 10);
            const username = `u${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 50);
            
            await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, 'Test User', 'staff', 'active']
            );

            // Login
            const result = await authService.login(email, password);

            // Property: Response should not contain password_hash
            expect(result.user.password_hash).toBeUndefined();
            expect(JSON.stringify(result)).not.toContain(password_hash);
          }
        ),
        { numRuns: 20 }
      );
    }, 120000);

    it('should never return password_hash in registration response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            name: fc.string({ minLength: 2, maxLength: 50 }),
            email: fc.emailAddress().map(email => `reg-${Date.now()}-${Math.random().toString(36).substring(7)}@test-property.com`),
            password: fc.string({ minLength: 8, maxLength: 20 })
          }),
          async ({ name, email, password }) => {
            // Create invitation with unique code
            const inviteCode = `test-invite-${Date.now()}-${Math.random().toString(36).substring(7)}`;
            const expiresAt = new Date();
            expiresAt.setDate(expiresAt.getDate() + 7);
            
            await pool.execute(
              'INSERT INTO invitation (email, token, role, status, expiresAt) VALUES (?, ?, ?, ?, ?)',
              [email, inviteCode, 'staff', 'pending', expiresAt]
            );

            // Register
            const result = await authService.register({ name, email, password, inviteCode });

            // Property: Response should not contain password_hash
            expect(result.user.password_hash).toBeUndefined();
            
            // Property: Verify password_hash is not in JSON string
            const resultString = JSON.stringify(result);
            expect(resultString).not.toMatch(/password_hash/);
          }
        ),
        { numRuns: 20 }
      );
    }, 120000);
  });

  describe('Property 26: Password Reset Token Uniqueness and Expiration', () => {
    /**
     * Property: For any password reset request, a unique reset token should be 
     * generated with an expiration time (default 1 hour), and expired tokens should 
     * be rejected.
     * 
     * **Validates: Requirements 9.1, 9.2, 9.4**
     */

    it('should generate unique reset tokens for each request', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.emailAddress().map(email => `reset-${Date.now()}-${Math.random().toString(36).substring(7)}@test-property.com`),
          fc.integer({ min: 2, max: 5 }),
          async (email, requestCount) => {
            // Create user with unique username
            const username = `${email.split('@')[0]}-${Date.now()}-${Math.random().toString(36).substring(7)}`;
            const password_hash = await bcrypt.hash('password123', 10);
            
            await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, 'Test User', 'staff', 'active']
            );

            // Generate multiple reset tokens
            const tokens = [];
            for (let i = 0; i < requestCount; i++) {
              const result = await authService.initiatePasswordReset(email);
              tokens.push(result.token);
            }

            // Property: All tokens should be unique
            const uniqueTokens = new Set(tokens);
            expect(uniqueTokens.size).toBe(tokens.length);

            // Property: Each token should be a valid hex string
            tokens.forEach(token => {
              if (token !== 'fake-token') { // Skip fake token for non-existent users
                expect(token).toMatch(/^[a-f0-9]{64}$/);
              }
            });
          }
        ),
        { numRuns: 10 }
      );
    }, 120000);

    it('should reject expired reset tokens', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `expired-${Date.now()}-${Math.random().toString(36).substring(7)}@test-property.com`),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            newPassword: fc.string({ minLength: 8, maxLength: 20 })
          }).filter(({ password, newPassword }) => password !== newPassword),
          async ({ email, password, newPassword }) => {
            // Create user with unique username
            const username = `${email.split('@')[0]}-${Date.now()}-${Math.random().toString(36).substring(7)}`;
            const password_hash = await bcrypt.hash(password, 10);
            
            const [result] = await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, 'Test User', 'staff', 'active']
            );
            
            const userID = result.insertId;

            // Create expired reset token
            const token = require('crypto').randomBytes(32).toString('hex');
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() - 2); // 2 hours ago (expired)
            
            await pool.execute(
              'INSERT INTO password_reset (userID, token, expiresAt) VALUES (?, ?, ?)',
              [userID, token, expiresAt]
            );

            // Property: Reset with expired token should be rejected
            await expect(
              authService.resetPassword(token, newPassword)
            ).rejects.toThrow(/expired/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 120000);

    it('should accept valid non-expired reset tokens', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `valid-${Date.now()}-${Math.random().toString(36).substring(7)}@test-property.com`),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            newPassword: fc.string({ minLength: 8, maxLength: 20 })
          }).filter(({ password, newPassword }) => password !== newPassword),
          async ({ email, password, newPassword }) => {
            // Create user with unique username
            const username = `${email.split('@')[0]}-${Date.now()}-${Math.random().toString(36).substring(7)}`;
            const password_hash = await bcrypt.hash(password, 10);
            
            await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, 'Test User', 'staff', 'active']
            );

            // Initiate password reset
            const resetResult = await authService.initiatePasswordReset(email);

            // Property: Reset with valid token should succeed
            const success = await authService.resetPassword(resetResult.token, newPassword);
            expect(success).toBe(true);

            // Property: Should be able to login with new password
            const loginResult = await authService.login(email, newPassword);
            expect(loginResult.token).toBeDefined();
          }
        ),
        { numRuns: 10 }
      );
    }, 120000);
  });

  describe('Property 27: Password Reset Token Invalidation', () => {
    /**
     * Property: For any successful password reset, the reset token should be 
     * invalidated and cannot be reused.
     * 
     * **Validates: Requirement 9.5**
     */

    it('should invalidate token after successful password reset', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `inv-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-property.com`),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            newPassword1: fc.string({ minLength: 8, maxLength: 20 }),
            newPassword2: fc.string({ minLength: 8, maxLength: 20 })
          }).filter(({ password, newPassword1, newPassword2 }) => 
            password !== newPassword1 && newPassword1 !== newPassword2
          ),
          async ({ email, password, newPassword1, newPassword2 }) => {
            // Create user with unique username
            const username = `u${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 50);
            const password_hash = await bcrypt.hash(password, 10);
            
            await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, 'Test User', 'staff', 'active']
            );

            // Initiate password reset
            const resetResult = await authService.initiatePasswordReset(email);
            const token = resetResult.token;

            // Reset password (first time)
            await authService.resetPassword(token, newPassword1);

            // Property: Attempting to reuse token should fail
            await expect(
              authService.resetPassword(token, newPassword2)
            ).rejects.toThrow(/invalid|expired/i);

            // Property: Password should still be newPassword1 (not newPassword2)
            const loginResult = await authService.login(email, newPassword1);
            expect(loginResult.token).toBeDefined();
          }
        ),
        { numRuns: 10 }
      );
    }, 120000);
  });
});
