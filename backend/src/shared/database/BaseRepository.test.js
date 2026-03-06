const BaseRepository = require('./BaseRepository');
const { getPool, createPool, closePool } = require('./connection');
const logger = require('../utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('BaseRepository', () => {
  let pool;
  let testRepository;
  const TEST_TABLE = 'test_users';

  beforeAll(async () => {
    // Create test database pool
    pool = createPool();

    // Create test table
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ${TEST_TABLE} (
        test_usersID INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        status VARCHAR(20) DEFAULT 'active',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });

  afterAll(async () => {
    // Drop test table
    await pool.execute(`DROP TABLE IF EXISTS ${TEST_TABLE}`);
    
    // Close pool
    await closePool();
  });

  beforeEach(async () => {
    // Clear test table before each test
    await pool.execute(`DELETE FROM ${TEST_TABLE}`);
    
    // Create repository instance
    testRepository = new BaseRepository(TEST_TABLE);
  });

  describe('create', () => {
    it('should create a new record and return it', async () => {
      const data = {
        name: 'John Doe',
        email: 'john@example.com',
        status: 'active'
      };

      const result = await testRepository.create(data);

      expect(result).toBeDefined();
      expect(result.test_usersID).toBeDefined();
      expect(result.name).toBe(data.name);
      expect(result.email).toBe(data.email);
      expect(result.status).toBe(data.status);
    });

    it('should release connection after successful create', async () => {
      const data = {
        name: 'Jane Doe',
        email: 'jane@example.com'
      };

      await testRepository.create(data);

      // Verify connection was released by checking pool stats
      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });

    it('should release connection after failed create', async () => {
      const data = {
        name: 'Duplicate User',
        email: 'duplicate@example.com'
      };

      // Create first record
      await testRepository.create(data);

      // Try to create duplicate (should fail on unique email)
      await expect(testRepository.create(data)).rejects.toThrow();

      // Verify connection was released
      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });
  });

  describe('findById', () => {
    it('should find record by ID', async () => {
      const data = {
        name: 'Test User',
        email: 'test@example.com'
      };

      const created = await testRepository.create(data);
      const found = await testRepository.findById(created.test_usersID);

      expect(found).toBeDefined();
      expect(found.test_usersID).toBe(created.test_usersID);
      expect(found.name).toBe(data.name);
      expect(found.email).toBe(data.email);
    });

    it('should return null if record not found', async () => {
      const found = await testRepository.findById(99999);
      expect(found).toBeNull();
    });

    it('should release connection after findById', async () => {
      await testRepository.findById(1);

      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });
  });

  describe('findAll', () => {
    beforeEach(async () => {
      // Create test data
      await testRepository.create({ name: 'User 1', email: 'user1@example.com', status: 'active' });
      await testRepository.create({ name: 'User 2', email: 'user2@example.com', status: 'inactive' });
      await testRepository.create({ name: 'User 3', email: 'user3@example.com', status: 'active' });
    });

    it('should find all records without filters', async () => {
      const results = await testRepository.findAll();
      expect(results).toHaveLength(3);
    });

    it('should find records with filters', async () => {
      const results = await testRepository.findAll({ status: 'active' });
      expect(results).toHaveLength(2);
      expect(results.every(r => r.status === 'active')).toBe(true);
    });

    it('should support pagination with limit', async () => {
      const results = await testRepository.findAll({}, { limit: 2 });
      expect(results).toHaveLength(2);
    });

    it('should support pagination with limit and offset', async () => {
      const results = await testRepository.findAll({}, { limit: 2, offset: 1 });
      expect(results).toHaveLength(2);
    });

    it('should support ordering', async () => {
      const results = await testRepository.findAll({}, { orderBy: 'name DESC' });
      expect(results[0].name).toBe('User 3');
    });

    it('should release connection after findAll', async () => {
      await testRepository.findAll();

      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });
  });

  describe('update', () => {
    it('should update record and return updated data', async () => {
      const created = await testRepository.create({
        name: 'Original Name',
        email: 'original@example.com'
      });

      const updated = await testRepository.update(created.test_usersID, {
        name: 'Updated Name'
      });

      expect(updated.name).toBe('Updated Name');
      expect(updated.email).toBe('original@example.com');
    });

    it('should release connection after update', async () => {
      const created = await testRepository.create({
        name: 'Test',
        email: 'test@example.com'
      });

      await testRepository.update(created.test_usersID, { name: 'Updated' });

      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });
  });

  describe('delete', () => {
    it('should delete record and return true', async () => {
      const created = await testRepository.create({
        name: 'To Delete',
        email: 'delete@example.com'
      });

      const result = await testRepository.delete(created.test_usersID);
      expect(result).toBe(true);

      const found = await testRepository.findById(created.test_usersID);
      expect(found).toBeNull();
    });

    it('should return false if record does not exist', async () => {
      const result = await testRepository.delete(99999);
      expect(result).toBe(false);
    });

    it('should release connection after delete', async () => {
      await testRepository.delete(1);

      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });
  });

  describe('count', () => {
    beforeEach(async () => {
      await testRepository.create({ name: 'User 1', email: 'user1@example.com', status: 'active' });
      await testRepository.create({ name: 'User 2', email: 'user2@example.com', status: 'inactive' });
      await testRepository.create({ name: 'User 3', email: 'user3@example.com', status: 'active' });
    });

    it('should count all records without filters', async () => {
      const count = await testRepository.count();
      expect(count).toBe(3);
    });

    it('should count records with filters', async () => {
      const count = await testRepository.count({ status: 'active' });
      expect(count).toBe(2);
    });

    it('should release connection after count', async () => {
      await testRepository.count();

      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });
  });

  describe('exists', () => {
    it('should return true if record exists', async () => {
      const created = await testRepository.create({
        name: 'Exists Test',
        email: 'exists@example.com'
      });

      const exists = await testRepository.exists(created.test_usersID);
      expect(exists).toBe(true);
    });

    it('should return false if record does not exist', async () => {
      const exists = await testRepository.exists(99999);
      expect(exists).toBe(false);
    });

    it('should release connection after exists check', async () => {
      await testRepository.exists(1);

      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });
  });

  describe('executeTransaction', () => {
    it('should commit transaction when all operations succeed', async () => {
      const result = await testRepository.executeTransaction(async (connection) => {
        // Create two records in transaction
        await connection.execute(
          `INSERT INTO ${TEST_TABLE} (name, email) VALUES (?, ?)`,
          ['User 1', 'user1@example.com']
        );
        await connection.execute(
          `INSERT INTO ${TEST_TABLE} (name, email) VALUES (?, ?)`,
          ['User 2', 'user2@example.com']
        );
        return 'success';
      });

      expect(result).toBe('success');

      // Verify both records were created
      const records = await testRepository.findAll();
      expect(records).toHaveLength(2);
    });

    it('should rollback transaction when operation fails', async () => {
      await expect(
        testRepository.executeTransaction(async (connection) => {
          // Create first record
          await connection.execute(
            `INSERT INTO ${TEST_TABLE} (name, email) VALUES (?, ?)`,
            ['User 1', 'user1@example.com']
          );
          
          // Try to create duplicate (should fail)
          await connection.execute(
            `INSERT INTO ${TEST_TABLE} (name, email) VALUES (?, ?)`,
            ['User 2', 'user1@example.com']
          );
        })
      ).rejects.toThrow();

      // Verify no records were created (rollback successful)
      const records = await testRepository.findAll();
      expect(records).toHaveLength(0);
    });

    it('should release connection after successful transaction', async () => {
      await testRepository.executeTransaction(async (connection) => {
        await connection.execute(
          `INSERT INTO ${TEST_TABLE} (name, email) VALUES (?, ?)`,
          ['User', 'user@example.com']
        );
      });

      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });

    it('should release connection after failed transaction', async () => {
      await expect(
        testRepository.executeTransaction(async (connection) => {
          throw new Error('Test error');
        })
      ).rejects.toThrow('Test error');

      const stats = pool.pool;
      expect(stats._freeConnections.length).toBeGreaterThan(0);
    });
  });

  describe('getIdColumn', () => {
    it('should return correct ID column name', () => {
      const idColumn = testRepository.getIdColumn();
      expect(idColumn).toBe('test_usersID');
    });

    it('should be overridable in child classes', () => {
      class CustomRepository extends BaseRepository {
        getIdColumn() {
          return 'id';
        }
      }

      const customRepo = new CustomRepository('custom_table');
      expect(customRepo.getIdColumn()).toBe('id');
    });
  });
});
