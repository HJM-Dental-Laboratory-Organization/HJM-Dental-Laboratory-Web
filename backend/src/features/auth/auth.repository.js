const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

/**
 * Auth repository for user authentication operations
 * Extends BaseRepository with auth-specific methods
 * Validates: Requirements 2.1, 9.1, 9.2
 */
class AuthRepository extends BaseRepository {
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
   * Update user password
   * @param {number} userId - User ID
   * @param {string} hashedPassword - Hashed password
   * @returns {Promise<boolean>}
   */
  async updatePassword(userId, hashedPassword) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [result] = await connection.execute(
        'UPDATE user SET password_hash = ? WHERE userID = ?',
        [hashedPassword, userId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error in updatePassword', {
        userId,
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
   * Create password reset token
   * @param {number} userId - User ID
   * @param {string} token - Reset token
   * @param {Date} expiresAt - Expiration date
   * @returns {Promise<Object>}
   */
  async createPasswordResetToken(userId, token, expiresAt) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [result] = await connection.execute(
        'INSERT INTO password_reset (userID, token, expiresAt) VALUES (?, ?, ?)',
        [userId, token, expiresAt]
      );
      
      return {
        resetID: result.insertId,
        userID: userId,
        token,
        expiresAt
      };
    } catch (error) {
      logger.error('Error in createPasswordResetToken', {
        userId,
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
   * Find password reset token
   * @param {string} token - Reset token
   * @returns {Promise<Object|null>}
   */
  async findPasswordResetToken(token) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM password_reset WHERE token = ? AND usedAt IS NULL',
        [token]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      logger.error('Error in findPasswordResetToken', {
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
   * Mark password reset token as used
   * @param {string} token - Reset token
   * @returns {Promise<boolean>}
   */
  async markPasswordResetTokenUsed(token) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [result] = await connection.execute(
        'UPDATE password_reset SET usedAt = NOW() WHERE token = ?',
        [token]
      );
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error in markPasswordResetTokenUsed', {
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
   * Find invitation by token
   * @param {string} token - Invitation token
   * @returns {Promise<Object|null>}
   */
  async findInvitationByToken(token) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT * FROM invitation WHERE token = ?',
        [token]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      logger.error('Error in findInvitationByToken', {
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
   * @param {number} userId - User ID who accepted
   * @returns {Promise<boolean>}
   */
  async markInvitationAccepted(invitationId, userId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [result] = await connection.execute(
        'UPDATE invitation SET status = ?, acceptedAt = NOW(), acceptedBy = ? WHERE invitationID = ?',
        ['accepted', userId, invitationId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error in markInvitationAccepted', {
        invitationId,
        userId,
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
   * Update last login timestamp
   * @param {number} userId - User ID
   * @returns {Promise<boolean>}
   */
  async updateLastLogin(userId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [result] = await connection.execute(
        'UPDATE user SET lastLogin = NOW() WHERE userID = ?',
        [userId]
      );
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error in updateLastLogin', {
        userId,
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

module.exports = AuthRepository;
