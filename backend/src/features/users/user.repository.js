const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

/**
 * User repository for user management operations
 * Extends BaseRepository with user-specific methods
 * Validates: Requirements 8.1-8.5
 */
class UserRepository extends BaseRepository {
  constructor() {
    super('user');
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Promise<Object|null>}
   */
  async findByEmail(email) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM user WHERE email = ?',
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
   * Find user by username
   * @param {string} username - Username
   * @returns {Promise<Object|null>}
   */
  async findByUsername(username) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM user WHERE username = ?',
        [username]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      logger.error('Error in findByUsername', {
        username,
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
   * Find users by role
   * @param {string} role - User role
   * @returns {Promise<Array>}
   */
  async findByRole(role) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM user WHERE role = ?',
        [role]
      );
      return rows;
    } catch (error) {
      logger.error('Error in findByRole', {
        role,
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
   * Find users by status
   * @param {string} status - User status
   * @returns {Promise<Array>}
   */
  async findByStatus(status) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM user WHERE status = ?',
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
}

module.exports = UserRepository;
