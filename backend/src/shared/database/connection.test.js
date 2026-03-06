/**
 * Unit tests for database connection pool
 * Tests connection creation, retry logic, and pool monitoring
 */

const {
  createPool,
  getPool,
  testConnection,
  executeWithRetry,
  getPoolStats,
  closePool
} = require('./connection');

// Mock logger to prevent console output during tests
jest.mock('../utils/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn()
}));

describe('Database Connection Pool', () => {
  afterEach(async () => {
    // Clean up pool after each test
    await closePool();
  });

  describe('createPool', () => {
    it('should create a connection pool', () => {
      const pool = createPool();
      expect(pool).toBeDefined();
      expect(pool.pool).toBeDefined();
    });

    it('should return the same pool instance on multiple calls', () => {
      const pool1 = createPool();
      const pool2 = createPool();
      expect(pool1).toBe(pool2);
    });
  });

  describe('getPool', () => {
    it('should return the connection pool', () => {
      const pool = getPool();
      expect(pool).toBeDefined();
    });

    it('should create pool if it does not exist', () => {
      const pool = getPool();
      expect(pool).toBeDefined();
    });
  });

  describe('getPoolStats', () => {
    it('should return pool statistics', () => {
      createPool();
      const stats = getPoolStats();
      
      expect(stats).toHaveProperty('totalConnections');
      expect(stats).toHaveProperty('activeConnections');
      expect(stats).toHaveProperty('idleConnections');
      expect(stats).toHaveProperty('queuedRequests');
      expect(stats).toHaveProperty('connectionLimit');
    });

    it('should return zero stats when pool does not exist', () => {
      const stats = getPoolStats();
      
      expect(stats.totalConnections).toBe(0);
      expect(stats.activeConnections).toBe(0);
      expect(stats.idleConnections).toBe(0);
      expect(stats.queuedRequests).toBe(0);
    });
  });

  describe('closePool', () => {
    it('should close the pool gracefully', async () => {
      createPool();
      await expect(closePool()).resolves.not.toThrow();
    });

    it('should not throw error if pool does not exist', async () => {
      await expect(closePool()).resolves.not.toThrow();
    });
  });
});

describe('Database Connection Integration', () => {
  // Skip integration tests if database is not available
  const skipIfNoDb = process.env.DB_HOST ? test : test.skip;

  afterAll(async () => {
    await closePool();
  });

  skipIfNoDb('should successfully test connection', async () => {
    const result = await testConnection(3, 500);
    expect(result).toBe(true);
  }, 15000);

  skipIfNoDb('should execute query with retry', async () => {
    const result = await executeWithRetry('SELECT 1 as test');
    expect(result).toBeDefined();
    expect(Array.isArray(result)).toBe(true);
  }, 10000);
});
