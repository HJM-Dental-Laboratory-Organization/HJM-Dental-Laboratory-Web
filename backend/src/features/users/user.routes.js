const express = require('express');
const UserController = require('./user.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const { authenticateToken, requireSysAdmin } = require('../../shared/middleware/auth.middleware');
const {
  createUserSchema,
  updateUserSchema,
  updateUserStatusSchema
} = require('./user.validator');

const router = express.Router();
const userController = new UserController();

/**
 * POST /api/users
 * Create new user
 * Requires authentication and admin role
 * Validates: Requirements 8.1
 */
router.post(
  '/',
  authenticateToken,
  requireSysAdmin,
  validateBody(createUserSchema),
  (req, res) => userController.createUser(req, res)
);

/**
 * GET /api/users
 * Get all users with optional filtering
 * Requires authentication and sysadmin role
 * Validates: Requirement 8.2
 */
router.get(
  '/',
  authenticateToken,
  requireSysAdmin,
  (req, res) => userController.getUsers(req, res)
);

/**
 * GET /api/users/me
 * Get current authenticated user
 * Requires authentication
 */
router.get(
  '/me',
  authenticateToken,
  (req, res) => userController.getCurrentUser(req, res)
);

/**
 * GET /api/users/:id
 * Get user by ID
 * Requires authentication and sysadmin role
 * Validates: Requirement 8.1
 */
router.get(
  '/:id',
  authenticateToken,
  requireSysAdmin,
  (req, res) => userController.getUserById(req, res)
);

/**
 * PUT /api/users/:id
 * Update user
 * Requires authentication and sysadmin role
 * Validates: Requirements 8.3, 8.6
 */
router.put(
  '/:id',
  authenticateToken,
  requireSysAdmin,
  validateBody(updateUserSchema),
  (req, res) => userController.updateUser(req, res)
);

/**
 * PUT /api/users/:id/status
 * Update user status
 * Requires authentication and sysadmin role
 * Validates: Requirement 8.4
 */
router.put(
  '/:id/status',
  authenticateToken,
  requireSysAdmin,
  validateBody(updateUserStatusSchema),
  (req, res) => userController.updateUserStatus(req, res)
);

/**
 * DELETE /api/users/:id
 * Delete user
 * Requires authentication and sysadmin role
 */
router.delete(
  '/:id',
  authenticateToken,
  requireSysAdmin,
  (req, res) => userController.deleteUser(req, res)
);

module.exports = router;
