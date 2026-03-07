const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

/**
 * Client repository for client management operations
 * Extends BaseRepository with client-specific methods
 * Validates: Requirements 5.1-5.6
 */
class ClientRepository extends BaseRepository {
  constructor() {
    super('client');
  }

  /**
   * Find clients by clinic ID
   * @param {number} clinicId - Clinic ID
   * @returns {Promise<Array>}
   */
  async findByClinicId(clinicId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM client WHERE clinicID = ?',
        [clinicId]
      );
      return rows;
    } catch (error) {
      logger.error('Error in findByClinicId', {
        clinicId,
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
   * Check if client has dependent job orders
   * @param {number} clientId - Client ID
   * @returns {Promise<boolean>}
   */
  async hasDependentJobOrders(clientId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT COUNT(*) as count FROM joborder WHERE clientID = ?',
        [clientId]
      );
      return rows[0].count > 0;
    } catch (error) {
      logger.error('Error in hasDependentJobOrders', {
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
}

module.exports = ClientRepository;
