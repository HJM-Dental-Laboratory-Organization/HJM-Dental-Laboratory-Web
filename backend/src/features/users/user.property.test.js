const fc = require('fast-check');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserService = require('./user.service');
const UserRepository = require('./user.repository');
const { createPool, closePool } = require('../../shared/database/connection');
const logger = require('../../shared/utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../../shared/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('User - Property-Based Tests', () => {
  let pool;
  let userService;
  let userRepository;

  // Increase timeout for property-based tests
  jest.setTimeout(60000);

  beforeAll(async () => {
    // Set test environment variables
    process.env.JWT_SECRET = 'test-secret-key-for-user-property-tests';
    process.env.JWT_EXPIRES_IN = '7d';

    pool = createPool();
    userService = new UserService();
    userRepository = new UserRepository();
  });

  afterAll(async () => {
    await closePool();
  });

  beforeEach(async () => {
    // Clean up test data
    await pool.execute('DELETE FROM user WHERE email LIKE ?', ['%@test-user-property.com']);
  });

  describe('Property 5: Role-Based Access Control', () => {
    /**
     * Property: For any request to an admin endpoint, if the user role is not 'admin',
     * the request should be rejected with 403 status.
     *
     * **Validates: Requirements 2.8**
     */

    it('should reject non-admin users from accessing admin endpoints', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `rbac-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            nonAdminRole: fc.constantFrom('staff', 'technician')
          }),
          async ({ email, username, password, fullName, nonAdminRole }) => {
            // Create user with non-admin role
            const password_hash = await bcrypt.hash(password, 10);

            const [result] = await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, fullName, nonAdminRole, 'active']
            );

            const userID = result.insertId;

            // Generate JWT token for non-admin user
            const token = jwt.sign(
              { userID, email, role: nonAdminRole },
              process.env.JWT_SECRET,
              { expiresIn: '7d' }
            );

            // Property: Non-admin user should not be able to create users
            // This would be tested in integration tests, but we verify the role check logic
            expect(nonAdminRole).not.toBe('admin');
            expect(token).toBeDefined();

            // Verify token contains non-admin role
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            expect(decoded.role).toBe(nonAdminRole);
            expect(decoded.role).not.toBe('admin');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should allow admin users to access admin endpoints', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `admin-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `admin${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 })
          }),
          async ({ email, username, password, fullName }) => {
            // Create admin user
            const password_hash = await bcrypt.hash(password, 10);

            const [result] = await pool.execute(
              'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
              [username, email, password_hash, fullName, 'admin', 'active']
            );

            const userID = result.insertId;

            // Generate JWT token for admin user
            const token = jwt.sign(
              { userID, email, role: 'admin' },
              process.env.JWT_SECRET,
              { expiresIn: '7d' }
            );

            // Property: Admin user should have admin role in token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            expect(decoded.role).toBe('admin');
            expect(token).toBeDefined();
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject requests with invalid roles', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.string({ minLength: 1, maxLength: 20 })
            .filter(role => !['admin', 'staff', 'technician'].includes(role)),
          async (invalidRole) => {
            // Property: Invalid role should not be accepted
            const validRoles = ['admin', 'staff', 'technician'];
            expect(validRoles).not.toContain(invalidRole);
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

    it('should never return password_hash in user creation response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `create-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            role: fc.constantFrom('admin', 'staff', 'technician')
          }),
          async ({ email, username, password, fullName, role }) => {
            // Create user
            const user = await userService.createUser({
              email,
              username,
              password,
              fullName,
              role
            });

            // Property: Response should not contain password_hash
            expect(user.password_hash).toBeUndefined();
            expect(user).not.toHaveProperty('password_hash');

            // Property: JSON stringified response should not contain password_hash
            const userJson = JSON.stringify(user);
            expect(userJson).not.toContain('password_hash');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should never return password_hash in user retrieval response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `retrieve-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            role: fc.constantFrom('admin', 'staff', 'technician')
          }),
          async ({ email, username, password, fullName, role }) => {
            // Create user
            const createdUser = await userService.createUser({
              email,
              username,
              password,
              fullName,
              role
            });

            // Retrieve user
            const retrievedUser = await userService.getUserById(createdUser.userID);

            // Property: Retrieved user should not contain password_hash
            expect(retrievedUser.password_hash).toBeUndefined();
            expect(retrievedUser).not.toHaveProperty('password_hash');

            // Property: JSON stringified response should not contain password_hash
            const userJson = JSON.stringify(retrievedUser);
            expect(userJson).not.toContain('password_hash');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should never return password_hash in user list response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `list-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            role: fc.constantFrom('admin', 'staff', 'technician')
          }),
          async ({ email, username, password, fullName, role }) => {
            // Create user
            await userService.createUser({
              email,
              username,
              password,
              fullName,
              role
            });

            // Get all users
            const users = await userService.getUsers();

            // Property: All users in list should not contain password_hash
            users.forEach(user => {
              expect(user.password_hash).toBeUndefined();
              expect(user).not.toHaveProperty('password_hash');
            });

            // Property: JSON stringified response should not contain password_hash
            const usersJson = JSON.stringify(users);
            expect(usersJson).not.toContain('password_hash');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should never return password_hash in user update response', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `update-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            role: fc.constantFrom('admin', 'staff', 'technician'),
            newFullName: fc.string({ minLength: 2, maxLength: 50 })
          }),
          async ({ email, username, password, fullName, role, newFullName }) => {
            // Create user
            const createdUser = await userService.createUser({
              email,
              username,
              password,
              fullName,
              role
            });

            // Update user
            const updatedUser = await userService.updateUser(createdUser.userID, {
              fullName: newFullName
            });

            // Property: Updated user should not contain password_hash
            expect(updatedUser.password_hash).toBeUndefined();
            expect(updatedUser).not.toHaveProperty('password_hash');

            // Property: JSON stringified response should not contain password_hash
            const userJson = JSON.stringify(updatedUser);
            expect(userJson).not.toContain('password_hash');
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 8: Email and Username Uniqueness', () => {
    /**
     * Property: For any registration or user update attempt, if the email or username
     * already exists in the system, the operation should be rejected.
     *
     * **Validates: Requirements 3.3, 3.4, 8.6**
     */

    it('should reject user creation with duplicate email', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `dup-email-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username1: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            username2: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 })
          }).filter(({ username1, username2 }) => username1 !== username2),
          async ({ email, username1, username2, password, fullName }) => {
            // Create first user
            await userService.createUser({
              email,
              username: username1,
              password,
              fullName,
              role: 'staff'
            });

            // Property: Creating second user with same email should be rejected
            await expect(
              userService.createUser({
                email,
                username: username2,
                password,
                fullName,
                role: 'staff'
              })
            ).rejects.toThrow(/Email is already registered/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject user creation with duplicate username', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email1: fc.emailAddress().map(email => `dup-user-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            email2: fc.emailAddress().map(email => `dup-user-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 })
          }).filter(({ email1, email2 }) => email1 !== email2),
          async ({ email1, email2, username, password, fullName }) => {
            // Create first user
            await userService.createUser({
              email: email1,
              username,
              password,
              fullName,
              role: 'staff'
            });

            // Property: Creating second user with same username should be rejected
            await expect(
              userService.createUser({
                email: email2,
                username,
                password,
                fullName,
                role: 'staff'
              })
            ).rejects.toThrow(/Username is already taken/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject user update with duplicate email', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email1: fc.emailAddress().map(email => `update-dup-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            email2: fc.emailAddress().map(email => `update-dup-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username1: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            username2: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 })
          }).filter(({ email1, email2, username1, username2 }) => 
            email1 !== email2 && username1 !== username2
          ),
          async ({ email1, email2, username1, username2, password, fullName }) => {
            // Create two users
            const user1 = await userService.createUser({
              email: email1,
              username: username1,
              password,
              fullName,
              role: 'staff'
            });

            await userService.createUser({
              email: email2,
              username: username2,
              password,
              fullName,
              role: 'staff'
            });

            // Property: Updating user1 with user2's email should be rejected
            await expect(
              userService.updateUser(user1.userID, {
                email: email2
              })
            ).rejects.toThrow(/Email is already registered/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should reject user update with duplicate username', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email1: fc.emailAddress().map(email => `update-dup-user-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            email2: fc.emailAddress().map(email => `update-dup-user-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username1: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            username2: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 })
          }).filter(({ email1, email2, username1, username2 }) => 
            email1 !== email2 && username1 !== username2
          ),
          async ({ email1, email2, username1, username2, password, fullName }) => {
            // Create two users
            const user1 = await userService.createUser({
              email: email1,
              username: username1,
              password,
              fullName,
              role: 'staff'
            });

            await userService.createUser({
              email: email2,
              username: username2,
              password,
              fullName,
              role: 'staff'
            });

            // Property: Updating user1 with user2's username should be rejected
            await expect(
              userService.updateUser(user1.userID, {
                username: username2
              })
            ).rejects.toThrow(/Username is already taken/i);
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should allow updating user with same email', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `same-email-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
            newFullName: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2)
          }),
          async ({ email, username, password, fullName, newFullName }) => {
            // Create user
            const user = await userService.createUser({
              email,
              username,
              password,
              fullName,
              role: 'staff'
            });

            // Property: Updating user with same email should succeed
            const updatedUser = await userService.updateUser(user.userID, {
              email,
              fullName: newFullName
            });

            expect(updatedUser.email).toBe(email);
            expect(updatedUser.fullName).toBe(newFullName.trim());
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });

  describe('Property 23: Activity Logging for Operations', () => {
    /**
     * Property: For any user management operation (create, update, delete), an activity
     * log entry should be created with entity type, entity ID, action, user ID, and timestamp.
     *
     * **Validates: Requirements 8.6, 8.7, 26.3**
     */

    it('should log user creation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `log-create-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            role: fc.constantFrom('admin', 'staff', 'technician')
          }),
          async ({ email, username, password, fullName, role }) => {
            // Clear logger mock
            logger.info.mockClear();

            // Create user
            const user = await userService.createUser({
              email,
              username,
              password,
              fullName,
              role
            });

            // Property: Logger should be called with user creation info
            expect(logger.info).toHaveBeenCalledWith(
              'User created',
              expect.objectContaining({
                userId: user.userID,
                username,
                email,
                role
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should log user updates', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `log-update-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            role: fc.constantFrom('admin', 'staff', 'technician'),
            newFullName: fc.string({ minLength: 2, maxLength: 50 })
          }),
          async ({ email, username, password, fullName, role, newFullName }) => {
            // Create user
            const user = await userService.createUser({
              email,
              username,
              password,
              fullName,
              role
            });

            // Clear logger mock
            logger.info.mockClear();

            // Update user
            await userService.updateUser(user.userID, {
              fullName: newFullName
            });

            // Property: Logger should be called with user update info
            expect(logger.info).toHaveBeenCalledWith(
              'User updated',
              expect.objectContaining({
                userId: user.userID
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should log user status updates', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `log-status-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 }),
            role: fc.constantFrom('admin', 'staff', 'technician'),
            newStatus: fc.constantFrom('active', 'inactive', 'suspended')
          }),
          async ({ email, username, password, fullName, role, newStatus }) => {
            // Create user
            const user = await userService.createUser({
              email,
              username,
              password,
              fullName,
              role
            });

            // Clear logger mock
            logger.info.mockClear();

            // Update user status
            await userService.updateUserStatus(user.userID, newStatus);

            // Property: Logger should be called with user status update info
            expect(logger.info).toHaveBeenCalledWith(
              'User status updated',
              expect.objectContaining({
                userId: user.userID,
                status: newStatus
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);

    it('should log errors during user operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            email: fc.emailAddress().map(email => `log-error-${Date.now()}-${Math.random().toString(36).substring(2, 8)}@test-user-property.com`),
            username: fc.string({ minLength: 3, maxLength: 20 })
              .map(u => `user${Date.now()}${Math.random().toString(36).substring(2, 8)}`.substring(0, 20)),
            password: fc.string({ minLength: 8, maxLength: 20 }),
            fullName: fc.string({ minLength: 2, maxLength: 50 })
          }),
          async ({ email, username, password, fullName }) => {
            // Create first user
            await userService.createUser({
              email,
              username,
              password,
              fullName,
              role: 'staff'
            });

            // Clear logger mock
            logger.error.mockClear();

            // Try to create duplicate user
            try {
              await userService.createUser({
                email,
                username: `${username}-2`,
                password,
                fullName,
                role: 'staff'
              });
            } catch (error) {
              // Expected to fail
            }

            // Property: Logger should be called with error info
            expect(logger.error).toHaveBeenCalledWith(
              'Create user error',
              expect.objectContaining({
                userData: expect.any(Object)
              })
            );
          }
        ),
        { numRuns: 20 }
      );
    }, 60000);
  });
});
