const UserService = require('./user.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const { recordAudit } = require('../../shared/utils/auditLog');
const { AuthorizationError, ValidationError } = require('../../shared/utils/errors');
const { ROLES, normalizeRole } = require('../../shared/constants/roles');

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
      if (normalizeRole(userData.role) === ROLES.SYSADMIN) {
        throw new AuthorizationError('Cannot assign sysadmin role via API');
      }

      const user = await this.userService.createUser(userData);
      recordAudit({
        req,
        action: 'user.create',
        tableName: 'user',
        recordID: user.userID,
        description: `Created user ${user.email} (${user.role})`,
        changes: { role: user.role, status: user.status },
      });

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
      if (normalizeRole(updateData.role) === ROLES.SYSADMIN) {
        throw new AuthorizationError('Cannot promote user to sysadmin via API');
      }
      const existing = await this.userService.getUserById(userId);
      if (normalizeRole(existing?.role) === ROLES.SYSADMIN) {
        throw new AuthorizationError('Cannot modify a sysadmin account');
      }

      const user = await this.userService.updateUser(userId, updateData);
      recordAudit({
        req,
        action: 'user.update',
        tableName: 'user',
        recordID: userId,
        description: `Updated user #${userId}`,
        changes: updateData,
      });

      return sendSuccess(res, user, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Update user status endpoint handler
   * PUT /api/users/:id/status (sysadmin only)
   */
  async updateUserStatus(req, res) {
    try {
      const userId = parseInt(req.params.id, 10);
      const { status } = req.body;
      if (userId === req.user.userID && status !== 'active') {
        throw new ValidationError('Cannot deactivate your own sysadmin account');
      }
      const existing = await this.userService.getUserById(userId);
      if (normalizeRole(existing?.role) === ROLES.SYSADMIN && status !== 'active') {
        throw new AuthorizationError('Cannot deactivate a sysadmin account');
      }

      const user = await this.userService.updateUserStatus(userId, status);
      recordAudit({
        req,
        action: 'user.status',
        tableName: 'user',
        recordID: userId,
        description: `Changed user #${userId} status to ${status}`,
        changes: { status },
      });

      return sendSuccess(res, user, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Delete user endpoint handler
   * DELETE /api/users/:id (sysadmin only)
   */
  async deleteUser(req, res) {
    try {
      const userId = parseInt(req.params.id, 10);
      if (userId === req.user.userID) {
        throw new ValidationError('Cannot delete your own sysadmin account');
      }
      const existing = await this.userService.getUserById(userId);
      if (normalizeRole(existing?.role) === ROLES.SYSADMIN) {
        throw new AuthorizationError('Cannot delete a sysadmin account');
      }
      await this.userService.deleteUser(userId);
      recordAudit({
        req,
        action: 'user.delete',
        tableName: 'user',
        recordID: userId,
        description: `Deleted user #${userId}`,
      });
      return sendSuccess(res, { message: 'User deleted successfully' }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = UserController;
