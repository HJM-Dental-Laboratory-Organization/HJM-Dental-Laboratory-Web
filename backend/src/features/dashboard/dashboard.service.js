const DashboardRepository = require('./dashboard.repository');
const logger = require('../../shared/utils/logger');

/**
 * Dashboard service for dashboard analytics business logic
 * Implements caching with 5-minute TTL
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4, 7.5
 */
class DashboardService {
  constructor() {
    this.dashboardRepository = new DashboardRepository();
    this.cache = new Map();
    this.CACHE_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds
  }

  /**
   * Generate cache key from date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {string}
   */
  generateCacheKey(startDate, endDate) {
    if (!startDate || !endDate) {
      return 'dashboard_all';
    }
    return `dashboard_${startDate.getTime()}_${endDate.getTime()}`;
  }

  /**
   * Check if cache entry is still valid
   * @param {string} key - Cache key
   * @returns {boolean}
   */
  isCacheValid(key) {
    if (!this.cache.has(key)) {
      return false;
    }

    const entry = this.cache.get(key);
    const now = Date.now();
    const isValid = (now - entry.timestamp) < this.CACHE_TTL;

    if (!isValid) {
      this.cache.delete(key);
    }

    return isValid;
  }

  /**
   * Get dashboard statistics with caching
   * @param {Object} options - Options object
   * @param {Date} options.startDate - Optional start date
   * @param {Date} options.endDate - Optional end date
   * @returns {Promise<Object>} Dashboard statistics
   */
  async getDashboardStats(options = {}) {
    try {
      const { startDate, endDate } = options;
      const cacheKey = this.generateCacheKey(startDate, endDate);

      // Check cache
      if (this.isCacheValid(cacheKey)) {
        logger.debug('Dashboard stats retrieved from cache', { cacheKey });
        return this.cache.get(cacheKey).data;
      }

      // Fetch fresh data
      const [totalCount, statusCounts, completionRate] = await Promise.all([
        this.dashboardRepository.countJobOrders(startDate, endDate),
        this.dashboardRepository.countJobOrdersByStatus(startDate, endDate),
        this.dashboardRepository.calculateCompletionRate(startDate, endDate)
      ]);

      const stats = {
        totalJobOrders: totalCount,
        jobOrdersByStatus: statusCounts,
        completionRate: completionRate,
        timestamp: new Date()
      };

      // Store in cache
      this.cache.set(cacheKey, {
        data: stats,
        timestamp: Date.now()
      });

      logger.info('Dashboard stats calculated and cached', {
        cacheKey,
        totalJobOrders: totalCount,
        completionRate: completionRate
      });

      return stats;
    } catch (error) {
      logger.error('Get dashboard stats error', {
        options,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Clear cache (useful for testing or manual refresh)
   */
  clearCache() {
    this.cache.clear();
    logger.debug('Dashboard cache cleared');
  }

  /**
   * Get job orders grouped by status
   * @param {Object} options - Optional startDate/endDate
   * @returns {Promise<Object>}
   */
  async getJobOrdersByStatus(options = {}) {
    const { startDate, endDate } = options;
    return this.dashboardRepository.countJobOrdersByStatus(startDate, endDate);
  }

  /**
   * Get completion rate
   * @param {Object} options - Optional startDate/endDate
   * @returns {Promise<number>}
   */
  async getCompletionRate(options = {}) {
    const { startDate, endDate } = options;
    return this.dashboardRepository.calculateCompletionRate(startDate, endDate);
  }

  /**
   * Get recent job orders
   * @param {number} limit - Max number of records
   * @returns {Promise<Array>}
   */
  /**
   * Get status overview summary
   */
  async getStatusOverview(options = {}) {
    const stats = await this.getDashboardStats(options);
    const byStatus = stats.jobOrdersByStatus || {};
    const total = stats.totalJobOrders || 0;
    const accepted = (byStatus.accepted || 0) + (byStatus.completed || 0);
    const declined = (byStatus.declined || 0) + (byStatus.cancelled || 0);
    const pending = Math.max(0, total - (accepted + declined));

    return {
      summary: {
        totalCases: total,
        accepted,
        declined,
        pending,
        completionRate: stats.completionRate || 0
      },
      byStatus
    };
  }

  /**
   * Get current updates formatted for dashboard
   */
  async getCurrentUpdates(limit = 10) {
    const recent = await this.dashboardRepository.getRecentJobOrders(limit);
    return (recent || []).map((order) => ({
      id: order.jobOrderID,
      case_id: String(order.caseID || order.jobOrderID),
      message: `Job order #${order.jobOrderID} (${order.patientName || 'Patient'}) - status: ${order.jobOrderStatus}`,
      status: order.jobOrderStatus === 'completed' || order.jobOrderStatus === 'accepted' ? 'ok' : order.jobOrderStatus === 'cancelled' || order.jobOrderStatus === 'declined' ? 'err' : 'pend',
      created_at: order.dateAdded || new Date().toISOString()
    }));
  }

  /**
   * Get daily cases overview
   */
  async getDailyCases(days = 10) {
    const span = Math.max(1, Math.min(90, parseInt(days, 10) || 10));
    const rows = await this.dashboardRepository.countJobOrdersPerDay(span);
    const counts = new Map((rows || []).map((row) => [row.day, Number(row.count)]));

    const pad = (n) => String(n).padStart(2, '0');
    const toLocalDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

    const today = new Date();
    const daily = [];
    for (let i = span - 1; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const date = toLocalDate(d);
      daily.push({
        date,
        count: counts.get(date) || 0,
        day: d.toLocaleDateString('en-US', { weekday: 'short' })
      });
    }
    return { daily };
  }

  async getRecentJobOrders(limit = 5) {
    return this.dashboardRepository.getRecentJobOrders(limit);
  }

  /**
   * Get recent activities
   * @param {number} limit - Max number of records
   * @returns {Promise<Array>}
   */
  async getRecentActivities(limit = 10) {
    return this.dashboardRepository.getRecentActivities(limit);
  }
}

module.exports = DashboardService;
