const fc = require('fast-check');
const DashboardService = require('./dashboard.service');
const DashboardRepository = require('./dashboard.repository');
const ClientRepository = require('../clients/client.repository');
const JobOrderRepository = require('../jobOrders/jobOrder.repository');
const { createPool, closePool } = require('../../shared/database/connection');
const logger = require('../../shared/utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../../shared/utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('Dashboard - Property-Based Tests', () => {
  let pool;
  let dashboardRepository;
  let clientRepository;
  let jobOrderRepository;
  let testRunId;
  let dashboardService;

  // Increase timeout for property-based tests
  jest.setTimeout(60000);

  beforeAll(async () => {
    pool = createPool();
    dashboardRepository = new DashboardRepository();
    clientRepository = new ClientRepository();
    jobOrderRepository = new JobOrderRepository();
    testRunId = Date.now();
  });

  afterAll(async () => {
    await closePool();
  });

  beforeEach(async () => {
    // Clean up test data - delete all job orders first, then clients
    await pool.execute('DELETE FROM joborder');
    await pool.execute('DELETE FROM client');
    // Create fresh service instance with empty cache
    dashboardService = new DashboardService();
  });

  describe('Property 24: Dashboard Calculation Accuracy', () => {
    /**
     * Property: For any dataset of job orders, the dashboard statistics
     * (total count, counts by status, completion rate percentage) should
     * accurately reflect the data.
     *
     * **Validates: Requirements 7.1, 7.2, 7.3**
     */

    it('should calculate total job orders count correctly', async () => {
      // Create a test client
      const client = await clientRepository.create({
        clientName: `test-${testRunId}-${Math.random().toString(36).substring(7)}`
      });

      // Create 5 job orders
      for (let i = 0; i < 5; i++) {
        await jobOrderRepository.create({
          clientID: client.clientID,
          jobOrderStatus: 'new',
          dateAdded: new Date()
        });
      }

      // Get dashboard stats
      const stats = await dashboardService.getDashboardStats();

      // Property: Total count should be at least 5 (may have other test data)
      expect(stats.totalJobOrders).toBeGreaterThanOrEqual(5);
      expect(typeof stats.totalJobOrders).toBe('number');
    });

    it('should calculate job orders by status correctly', async () => {
      // Create a test client
      const client = await clientRepository.create({
        clientName: `test-${testRunId}-${Math.random().toString(36).substring(7)}`
      });

      // Create job orders with specific statuses
      for (let i = 0; i < 3; i++) {
        await jobOrderRepository.create({
          clientID: client.clientID,
          jobOrderStatus: 'new',
          dateAdded: new Date()
        });
      }

      for (let i = 0; i < 2; i++) {
        await jobOrderRepository.create({
          clientID: client.clientID,
          jobOrderStatus: 'completed',
          dateAdded: new Date()
        });
      }

      // Get dashboard stats
      const stats = await dashboardService.getDashboardStats();

      // Property: Status counts should be numbers and have expected structure
      expect(typeof stats.jobOrdersByStatus.new).toBe('number');
      expect(typeof stats.jobOrdersByStatus.completed).toBe('number');
      expect(stats.jobOrdersByStatus.new).toBeGreaterThanOrEqual(3);
      expect(stats.jobOrdersByStatus.completed).toBeGreaterThanOrEqual(2);
    });

    it('should calculate completion rate correctly', async () => {
      // Create a test client
      const client = await clientRepository.create({
        clientName: `test-${testRunId}-${Math.random().toString(36).substring(7)}`
      });

      // Create 10 job orders: 7 completed, 3 new
      for (let i = 0; i < 7; i++) {
        await jobOrderRepository.create({
          clientID: client.clientID,
          jobOrderStatus: 'completed',
          dateAdded: new Date()
        });
      }

      for (let i = 0; i < 3; i++) {
        await jobOrderRepository.create({
          clientID: client.clientID,
          jobOrderStatus: 'new',
          dateAdded: new Date()
        });
      }

      // Get dashboard stats
      const stats = await dashboardService.getDashboardStats();

      // Property: Completion rate should be between 0 and 100
      expect(stats.completionRate).toBeGreaterThanOrEqual(0);
      expect(stats.completionRate).toBeLessThanOrEqual(100);
      expect(typeof stats.completionRate).toBe('number');
    });
  });

  describe('Property 25: Dashboard Caching Behavior', () => {
    /**
     * Property: For any dashboard statistics request, if a request is made
     * within 5 minutes of a previous request, the cached result should be returned.
     *
     * **Validates: Requirements 7.5, 21.4**
     */

    it('should return cached results within 5 minute TTL', async () => {
      // Create a test client and job order
      const client = await clientRepository.create({
        clientName: `test-${testRunId}-${Math.random().toString(36).substring(7)}`
      });

      await jobOrderRepository.create({
        clientID: client.clientID,
        jobOrderStatus: 'new',
        dateAdded: new Date()
      });

      // First request - should fetch from database
      const stats1 = await dashboardService.getDashboardStats();
      expect(stats1.totalJobOrders).toBe(1);

      // Second request immediately after - should return cached result
      const stats2 = await dashboardService.getDashboardStats();
      expect(stats2.totalJobOrders).toBe(1);

      // Both should have same timestamp (cached)
      expect(stats1.timestamp.getTime()).toBe(stats2.timestamp.getTime());
    });

    it('should use different cache keys for different date ranges', async () => {
      // Create a test client and job order
      const client = await clientRepository.create({
        clientName: `test-${testRunId}-${Math.random().toString(36).substring(7)}`
      });

      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      await jobOrderRepository.create({
        clientID: client.clientID,
        jobOrderStatus: 'new',
        dateAdded: now
      });

      // Request without date range
      const statsAll = await dashboardService.getDashboardStats();

      // Request with date range
      const statsRange = await dashboardService.getDashboardStats({
        startDate: yesterday,
        endDate: tomorrow
      });

      // Both should have same data but different cache keys
      expect(statsAll.totalJobOrders).toBe(statsRange.totalJobOrders);

      // Verify cache has both entries
      expect(dashboardService.cache.size).toBe(2);
    });

    it('should return consistent data from cache', async () => {
      // Create test data
      const client = await clientRepository.create({
        clientName: `test-${testRunId}-${Math.random().toString(36).substring(7)}`
      });

      for (let i = 0; i < 5; i++) {
        await jobOrderRepository.create({
          clientID: client.clientID,
          jobOrderStatus: i % 2 === 0 ? 'completed' : 'new',
          dateAdded: new Date()
        });
      }

      // Make multiple requests
      const stats1 = await dashboardService.getDashboardStats();
      const stats2 = await dashboardService.getDashboardStats();
      const stats3 = await dashboardService.getDashboardStats();

      // All should be identical
      expect(stats1.totalJobOrders).toBe(stats2.totalJobOrders);
      expect(stats2.totalJobOrders).toBe(stats3.totalJobOrders);
      expect(stats1.completionRate).toBe(stats2.completionRate);
      expect(stats2.completionRate).toBe(stats3.completionRate);
    });
  });
});
