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

  async findPaged({ clientID, status, limit = 50, offset = 0 } = {}) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const where = ['archivedAt IS NULL'];
      const params = [];
      if (clientID) {
        where.push('clientID = ?');
        params.push(Number(clientID));
      }
      if (status) {
        where.push('jobOrderStatus = ?');
        params.push(String(status));
      }
      const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
      const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
      const safeOffset = Math.max(Number(offset) || 0, 0);
      const [rows] = await connection.query(
        `SELECT * FROM joborder ${whereSql} ORDER BY jobOrderID DESC LIMIT ? OFFSET ?`,
        [...params, safeLimit, safeOffset]
      );
      return rows;
    } catch (error) {
      logger.error('Error in findPaged', { error: error.message });
      throw error;
    } finally {
      if (connection) connection.release();
    }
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
        'SELECT * FROM joborder WHERE clientID = ? AND archivedAt IS NULL ORDER BY dateAdded DESC',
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
        'SELECT * FROM joborder WHERE jobOrderStatus = ? AND archivedAt IS NULL ORDER BY dateAdded DESC',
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
        'SELECT * FROM joborder WHERE dateAdded >= ? AND dateAdded <= ? AND archivedAt IS NULL ORDER BY dateAdded DESC',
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
  async findActiveAll() {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM joborder WHERE archivedAt IS NULL ORDER BY jobOrderID DESC'
      );
      return rows;
    } catch (error) {
      logger.error('Error in findActiveAll', { error: error.message });
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }

  async softDelete(jobOrderId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [result] = await connection.execute(
        'UPDATE joborder SET archivedAt = NOW() WHERE jobOrderID = ? AND archivedAt IS NULL',
        [jobOrderId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error in softDelete', { jobOrderId, error: error.message });
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }
}

module.exports = JobOrderRepository;
