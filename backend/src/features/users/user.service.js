const bcrypt = require('bcryptjs');
const UserRepository = require('./user.repository');
const logger = require('../../shared/utils/logger');
const {
  ValidationError,
  NotFoundError,
  ConflictError
} = require('../../shared/utils/errors');

/**
 * User service for user management business logic
 * Validates: Requirements 8.1-8.7, 26.3
 */
class UserService {
  constructor() {
    this.userRepository = new UserRepository();
    this.bcryptRounds = 10;
  }

  /**
   * Create new user (validate email/username uniqueness)
   * @param {Object} userData - User data
   * @returns {Promise<Object>}
   */
  async createUser(userData) {
    try {
      // Normalize email and username
      const normalizedEmail = userData.email.trim().toLowerCase();
      const normalizedUsername = userData.username.trim();

      // Check if email already exists
      const existingEmail = await this.userRepository.findByEmail(normalizedEmail);
      if (existingEmail) {
        throw new ConflictError('Email is already registered');
      }

      // Check if username already exists
      const existingUsername = await this.userRepository.findByUsername(normalizedUsername);
      if (existingUsername) {
        throw new ConflictError('Username is already taken');
      }

      // Hash password
      const password_hash = await bcrypt.hash(userData.password, this.bcryptRounds);

      // Create user
      const user = await this.userRepository.create({
        username: normalizedUsername,
        email: normalizedEmail,
        password_hash,
        fullName: userData.fullName.trim(),
        role: userData.role,
        status: 'active'
      });

      logger.info('User created', {
        userId: user.userID,
        username: normalizedUsername,
        email: normalizedEmail,
        role: userData.role
      });

      // Return user without password hash
      return this.sanitizeUser(user);
    } catch (error) {
      logger.error('Create user error', {
        userData: { ...userData, password: '***' },
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get all users with optional filtering (role, status)
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>}
   */
  async getUsers(filters = {}) {
    try {
      let users = [];

      // Apply filters
      if (filters.role) {
        users = await this.userRepository.findByRole(filters.role);
      } else if (filters.status) {
        users = await this.userRepository.findByStatus(filters.status);
      } else {
        users = await this.userRepository.findAll();
      }

      logger.info('Retrieved users', {
        count: users.length,
        filters
      });

      // Return users without password hashes
      return users.map(user => this.sanitizeUser(user));
    } catch (error) {
      logger.error('Get users error', {
        filters,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get user by ID
   * @param {number} userId - User ID
   * @returns {Promise<Object>}
   */
  async getUserById(userId) {
    try {
      const user = await this.userRepository.findById(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      return this.sanitizeUser(user);
    } catch (error) {
      logger.error('Get user by ID error', {
        userId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update user (validate email uniqueness)
   * @param {number} userId - User ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>}
   */
  async updateUser(userId, updateData) {
    try {
      // Check if user exists
      const user = await this.userRepository.findById(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      // If email is being updated, validate uniqueness
      if (updateData.email !== undefined) {
        const normalizedEmail = updateData.email.trim().toLowerCase();
        
        // Check if email is different from current
        if (normalizedEmail !== user.email) {
          const existingEmail = await this.userRepository.findByEmail(normalizedEmail);
          if (existingEmail) {
            throw new ConflictError('Email is already registered');
          }
        }
        
        updateData.email = normalizedEmail;
      }

      // If username is being updated, validate uniqueness
      if (updateData.username !== undefined) {
        const normalizedUsername = updateData.username.trim();
        
        // Check if username is different from current
        if (normalizedUsername !== user.username) {
          const existingUsername = await this.userRepository.findByUsername(normalizedUsername);
          if (existingUsername) {
            throw new ConflictError('Username is already taken');
          }
        }
        
        updateData.username = normalizedUsername;
      }

      // Trim string fields if present
      if (updateData.fullName !== undefined) {
        updateData.fullName = updateData.fullName.trim();
      }

      // Update user
      const updatedUser = await this.userRepository.update(userId, updateData);

      logger.info('User updated', {
        userId,
        updateData: { ...updateData, password: updateData.password ? '***' : undefined }
      });

      return this.sanitizeUser(updatedUser);
    } catch (error) {
      logger.error('Update user error', {
        userId,
        updateData: { ...updateData, password: updateData.password ? '***' : undefined },
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update user status
   * @param {number} userId - User ID
   * @param {string} status - New status
   * @returns {Promise<Object>}
   */
  async updateUserStatus(userId, status) {
    try {
      // Check if user exists
      const user = await this.userRepository.findById(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      // Update status
      const updatedUser = await this.userRepository.update(userId, { status });

      logger.info('User status updated', {
        userId,
        status
      });

      return this.sanitizeUser(updatedUser);
    } catch (error) {
      logger.error('Update user status error', {
        userId,
        status,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Delete user by ID
   * @param {number} userId - User ID
   * @returns {Promise<boolean>}
   */
  async deleteUser(userId) {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new NotFoundError('User not found');
      }

      const success = await this.userRepository.delete(userId);
      if (success) {
        logger.info('User deleted', { userId });
      }
      return success;
    } catch (error) {
      logger.error('Delete user error', {
        userId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Sanitize user object (remove password hash)
   * @param {Object} user - User object
   * @returns {Object} Sanitized user object
   */
  sanitizeUser(user) {
    const { password_hash, ...sanitized } = user;
    return sanitized;
  }
}

module.exports = UserService;
