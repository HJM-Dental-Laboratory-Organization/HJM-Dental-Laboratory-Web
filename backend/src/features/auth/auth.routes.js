const express = require('express');
const AuthController = require('./auth.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const { authenticateToken } = require('../../shared/middleware/auth.middleware');
const {
  authRateLimiter,
  passwordResetRateLimiter
} = require('../../shared/middleware/rateLimiter.middleware');
const {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  validateResetTokenSchema
} = require('./auth.validator');

const router = express.Router();
const authController = new AuthController();

/**
 * POST /api/auth/login
 * Authenticate user with email and password
 * Validates: Requirements 2.1, 3.1, 9.1
 */
router.post(
  '/login',
  authRateLimiter,
  validateBody(loginSchema),
  (req, res) => authController.login(req, res)
);

/**
 * POST /api/auth/register
 * Register new user with invitation code
 * Validates: Requirements 2.1, 3.1, 9.1
 */
router.post(
  '/register',
  authRateLimiter,
  validateBody(registerSchema),
  (req, res) => authController.register(req, res)
);

/**
 * POST /api/auth/forgot-password
 * Initiate password reset process
 * Validates: Requirements 2.1, 3.1, 9.1
 */
router.post(
  '/forgot-password',
  passwordResetRateLimiter,
  validateBody(forgotPasswordSchema),
  (req, res) => authController.forgotPassword(req, res)
);

/**
 * POST /api/auth/reset-password
 * Reset password with token
 * Validates: Requirements 2.1, 3.1, 9.1
 */
router.post(
  '/reset-password',
  validateBody(resetPasswordSchema),
  (req, res) => authController.resetPassword(req, res)
);

/**
 * POST /api/auth/validate-reset-token
 * Validate password reset token
 * Validates: Requirements 2.1, 3.1, 9.1
 */
router.post(
  '/validate-reset-token',
  validateBody(validateResetTokenSchema),
  (req, res) => authController.validateResetToken(req, res)
);

/**
 * POST /api/auth/validate-reset
 * Alias for /validate-reset-token
 */
router.post(
  '/validate-reset',
  validateBody(validateResetTokenSchema),
  (req, res) => authController.validateResetToken(req, res)
);

/**
 * POST /api/auth/logout
 * Logout current user
 */
router.post(
  '/logout',
  (req, res) => authController.logout(req, res)
);

/**
 * POST /api/auth/verify-token
 * Verify JWT token validity
 */
router.post(
  '/verify-token',
  (req, res) => authController.verifyToken(req, res)
);

/**
 * POST /api/auth/refresh-token
 * Refresh JWT token
 */
router.post(
  '/refresh-token',
  (req, res) => authController.refreshToken(req, res)
);

/**
 * GET /api/auth/me
 * Get current authenticated user
 * Protected route - requires valid JWT token
 * Validates: Requirements 2.1, 3.1, 9.1
 */
router.get(
  '/me',
  authenticateToken,
  (req, res) => authController.getCurrentUser(req, res)
);

module.exports = router;
