const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

/**
 * Invitation repository for invitation management operations
 * Extends BaseRepository with invitation-specific methods
 * Validates: Requirements 11.1, 11.4
 */
class InvitationRepository extends BaseRepository {
  constructor() {
    super('invitation');
  }

  /**
   * Find invitation by code (token)
   * @param {string} code - Invitation code
   * @returns {Promise<Object|null>}
   */
  async findByCode(code) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM invitation WHERE token = ?',
        [code]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      logger.error('Error in findByCode', {
        code,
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
   * Find invitation by token (alias for findByCode)
   * @param {string} token - Invitation token
   * @returns {Promise<Object|null>}
   */
  async findByToken(token) {
    return this.findByCode(token);
  }

  /**
   * Find invitation by email
   * @param {string} email - Email address
   * @returns {Promise<Object|null>}
   */
  async findByEmail(email) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM invitation WHERE email = ? ORDER BY createdAt DESC LIMIT 1',
        [email]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      logger.error('Error in findByEmail', {
        email,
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
   * Mark invitation as accepted
   * @param {number} invitationId - Invitation ID
   * @returns {Promise<boolean>}
   */
  async markAsAccepted(invitationId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [result] = await connection.execute(
        'UPDATE invitation SET status = ? WHERE invitationID = ?',
        ['accepted', invitationId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error in markAsAccepted', {
        invitationId,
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
   * Find all invitations with optional status filter
   * @param {string} status - Optional status filter
   * @returns {Promise<Array>}
   */
  async findAllByStatus(status = null) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      let query = 'SELECT * FROM invitation';
      const params = [];
      
      if (status) {
        query += ' WHERE status = ?';
        params.push(status);
      }
      
      query += ' ORDER BY createdAt DESC';
      
      const [rows] = await connection.execute(query, params);
      return rows;
    } catch (error) {
      logger.error('Error in findAllByStatus', {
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
}

module.exports = InvitationRepository;
