const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

/**
 * Job order repository for job order management operations
 * Extends BaseRepository with job order-specific methods
 * Validates: Requirements 6.1-6.10
 */
class JobOrderRepository extends BaseRepository {
  constructor() {
    super('joborder');
  }

  /**
   * Find job orders by client ID
   * @param {number} clientId - Client ID
   * @returns {Promise<Array>}
   */
  async findByClientId(clientId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM joborder WHERE clientID = ? ORDER BY dateAdded DESC',
        [clientId]
      );
      return rows;
    } catch (error) {
      logger.error('Error in findByClientId', {
        clientId,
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
   * Find job orders by status
   * @param {string} status - Job order status
   * @returns {Promise<Array>}
   */
  async findByStatus(status) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM joborder WHERE jobOrderStatus = ? ORDER BY dateAdded DESC',
        [status]
      );
      return rows;
    } catch (error) {
      logger.error('Error in findByStatus', {
        status,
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
   * Find job orders by date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Promise<Array>}
   */
  async findByDateRange(startDate, endDate) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM joborder WHERE dateAdded >= ? AND dateAdded <= ? ORDER BY dateAdded DESC',
        [startDate, endDate]
      );
      return rows;
    } catch (error) {
      logger.error('Error in findByDateRange', {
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
}

module.exports = JobOrderRepository;
