const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

/**
 * Dashboard repository for dashboard analytics operations
 * Extends BaseRepository with dashboard-specific methods
 * Validates: Requirements 7.1, 7.2, 7.3, 7.4
 */
class DashboardRepository extends BaseRepository {
  constructor() {
    super('joborder');
  }

  /**
   * Count total job orders with optional date range filtering
   * @param {Date} startDate - Optional start date
   * @param {Date} endDate - Optional end date
   * @returns {Promise<number>}
   */
  async countJobOrders(startDate = null, endDate = null) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      let sql = 'SELECT COUNT(*) as total FROM joborder';
      const params = [];

      if (startDate && endDate) {
        sql += ' WHERE dateAdded >= ? AND dateAdded <= ?';
        params.push(startDate, endDate);
      }

      const [rows] = await connection.execute(sql, params);
      return rows[0].total;
    } catch (error) {
      logger.error('Error in countJobOrders', {
        startDate,
        endDate,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Count job orders by status with optional date range filtering
   * @param {Date} startDate - Optional start date
   * @param {Date} endDate - Optional end date
   * @returns {Promise<Object>} Object with status counts
   */
  async countJobOrdersByStatus(startDate = null, endDate = null) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      let sql = `
        SELECT 
          jobOrderStatus as status,
          COUNT(*) as count
        FROM joborder
      `;
      const params = [];

      if (startDate && endDate) {
        sql += ' WHERE dateAdded >= ? AND dateAdded <= ?';
        params.push(startDate, endDate);
      }

      sql += ' GROUP BY jobOrderStatus';

      const [rows] = await connection.execute(sql, params);
      
      // Convert to object with status as key
      const statusCounts = {
        new: 0,
        'in-progress': 0,
        completed: 0,
        cancelled: 0,
        accepted: 0,
        declined: 0
      };

      rows.forEach(row => {
        if (statusCounts.hasOwnProperty(row.status)) {
          statusCounts[row.status] = row.count;
        }
      });

      return statusCounts;
    } catch (error) {
      logger.error('Error in countJobOrdersByStatus', {
        startDate,
        endDate,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Calculate completion rate percentage
   * @param {Date} startDate - Optional start date
   * @param {Date} endDate - Optional end date
   * @returns {Promise<number>} Completion rate as percentage (0-100)
   */
  async calculateCompletionRate(startDate = null, endDate = null) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      let sql = `
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN jobOrderStatus = 'completed' THEN 1 ELSE 0 END) as completed
        FROM joborder
      `;
      const params = [];

      if (startDate && endDate) {
        sql += ' WHERE dateAdded >= ? AND dateAdded <= ?';
        params.push(startDate, endDate);
      }

      const [rows] = await connection.execute(sql, params);
      
      const total = rows[0].total;
      const completed = rows[0].completed || 0;

      if (total === 0) {
        return 0;
      }

      const rate = (completed / total) * 100;
      return Math.round(rate * 100) / 100; // Round to 2 decimal places
    } catch (error) {
      logger.error('Error in calculateCompletionRate', {
        startDate,
        endDate,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Get recent job orders for dashboard display
   * @param {number} limit - Max number of records
   * @returns {Promise<Array>}
   */
  async getRecentJobOrders(limit = 5) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const safeLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 5));
      const [rows] = await connection.execute(
        `SELECT * FROM joborder ORDER BY dateAdded DESC, jobOrderID DESC LIMIT ${safeLimit}`
      );
      return rows;
    } catch (error) {
      logger.error('Error in getRecentJobOrders', {
        limit,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Count job orders created per calendar day for the last N days (today included).
   * Grouping happens in SQL on the stored DATE so no timezone shifting can occur.
   * @param {number} days - Number of days to look back
   * @returns {Promise<Array<{day: string, count: number}>>}
   */
  async countJobOrdersPerDay(days = 10) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const safeDays = Math.max(1, Math.min(90, parseInt(days, 10) || 10));
      const [rows] = await connection.execute(
        `SELECT DATE_FORMAT(dateAdded, '%Y-%m-%d') AS day, COUNT(*) AS count
         FROM joborder
         WHERE dateAdded >= DATE_SUB(CURDATE(), INTERVAL ${safeDays - 1} DAY)
         GROUP BY DATE_FORMAT(dateAdded, '%Y-%m-%d')`
      );
      return rows;
    } catch (error) {
      logger.error('Error in countJobOrdersPerDay', {
        days,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Get recent activity logs
   * @param {number} limit - Max number of records
   * @returns {Promise<Array>}
   */
  async getRecentActivities(limit = 10) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const safeLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
      const [rows] = await connection.execute(
        `SELECT * FROM activity_log ORDER BY createdAt DESC LIMIT ${safeLimit}`
      );
      return rows;
    } catch (error) {
      logger.error('Error in getRecentActivities', {
        limit,
        error: error.message
      });
      return [];
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }
}

module.exports = DashboardRepository;
