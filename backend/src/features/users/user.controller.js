const UserService = require('./user.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const logger = require('../../shared/utils/logger');

/**
 * User controller for handling user endpoints
 * Validates: Requirements 8.1-8.5
 */
class UserController {
  constructor() {
    this.userService = new UserService();
  }

  /**
   * Create user endpoint handler
   * POST /api/users (admin only)
   */
  async createUser(req, res) {
    try {
      const userData = req.body;
      
      const user = await this.userService.createUser(userData);
      
      return sendSuccess(res, user, 201);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get all users endpoint handler
   * GET /api/users (admin only)
   */
  async getUsers(req, res) {
    try {
      const filters = req.query;
      
      const users = await this.userService.getUsers(filters);
      
      return sendSuccess(res, users, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get current authenticated user endpoint handler
   * GET /api/users/me
   */
  async getCurrentUser(req, res) {
    try {
      const userId = req.user.userID;
      const user = await this.userService.getUserById(userId);
      return sendSuccess(res, user, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get user by ID endpoint handler
   * GET /api/users/:id
   */
  async getUserById(req, res) {
    try {
      const userId = parseInt(req.params.id, 10);
      
      const user = await this.userService.getUserById(userId);
      
      return sendSuccess(res, user, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Update user endpoint handler
   * PUT /api/users/:id (admin only)
   */
  async updateUser(req, res) {
    try {
      const userId = parseInt(req.params.id, 10);
      const updateData = req.body;
      
      const user = await this.userService.updateUser(userId, updateData);
      
      return sendSuccess(res, user, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Update user status endpoint handler
   * PUT /api/users/:id/status (admin only)
   */
  async updateUserStatus(req, res) {
    try {
      const userId = parseInt(req.params.id, 10);
      const { status } = req.body;
      
      const user = await this.userService.updateUserStatus(userId, status);
      
      return sendSuccess(res, user, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Delete user endpoint handler
   * DELETE /api/users/:id (admin only)
   */
  async deleteUser(req, res) {
    try {
      const userId = parseInt(req.params.id, 10);
      await this.userService.deleteUser(userId);
      return sendSuccess(res, { message: 'User deleted successfully' }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = UserController;
