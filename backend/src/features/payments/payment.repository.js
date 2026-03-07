const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

/**
 * Payment repository for payment management operations
 * Extends BaseRepository with payment-specific methods
 * Validates: Requirements 10.1-10.5
 */
class PaymentRepository extends BaseRepository {
  constructor() {
    super('payment');
  }

  /**
   * Find payments by job order ID
   * @param {number} jobOrderId - Job order ID
   * @returns {Promise<Array>}
   */
  async findByJobOrderId(jobOrderId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM payment WHERE jobOrderID = ? ORDER BY paymentDate DESC',
        [jobOrderId]
      );
      return rows;
    } catch (error) {
      logger.error('Error in findByJobOrderId', {
        jobOrderId,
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
   * Find payments by status
   * @param {string} status - Payment status
   * @returns {Promise<Array>}
   */
  async findByStatus(status) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM payment WHERE status = ? ORDER BY paymentDate DESC',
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
   * Find payments by date range
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {Promise<Array>}
   */
  async findByDateRange(startDate, endDate) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM payment WHERE paymentDate >= ? AND paymentDate <= ? ORDER BY paymentDate DESC',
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

module.exports = PaymentRepository;
