const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

/**
 * Clinic repository for clinic management operations
 * Extends BaseRepository with clinic-specific methods
 * Validates: Requirements 25.1, 25.3, 25.4, 25.5, 25.6
 */
class ClinicRepository extends BaseRepository {
  constructor() {
    super('clinic');
  }

  /**
   * Find clinic by name
   * @param {string} name - Clinic name
   * @returns {Promise<Object|null>}
   */
  async findByName(name) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM clinic WHERE clinicName = ?',
        [name]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      logger.error('Error in findByName', {
        name,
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
   * Check if clinic has dependent clients
   * @param {number} clinicId - Clinic ID
   * @returns {Promise<boolean>}
   */
  async hasDependentClients(clinicId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT COUNT(*) as count FROM client WHERE clinicID = ?',
        [clinicId]
      );
      return rows[0].count > 0;
    } catch (error) {
      logger.error('Error in hasDependentClients', {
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
}

module.exports = ClinicRepository;
