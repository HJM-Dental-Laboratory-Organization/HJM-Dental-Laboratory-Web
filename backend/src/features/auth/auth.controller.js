const AuthService = require('./auth.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const { NotFoundError } = require('../../shared/utils/errors');
const logger = require('../../shared/utils/logger');

/**
 * Auth controller for handling authentication endpoints
 * Validates: Requirements 2.1, 3.1, 9.1
 */
class AuthController {
  constructor() {
    this.authService = new AuthService();
  }

  /**
   * Login endpoint handler
   * POST /api/auth/login
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      const result = await this.authService.login(email, password);
      
      return sendSuccess(res, result, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Register endpoint handler
   * POST /api/auth/register
   */
  async register(req, res) {
    try {
      const { name, fullName, username, email, password, inviteCode, invitationCode } = req.body;
      
      const result = await this.authService.register({
        name: name || fullName,
        username,
        email,
        password,
        inviteCode: inviteCode || invitationCode
      });
      
      return sendSuccess(res, result, 201);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Logout endpoint handler
   * POST /api/auth/logout
   */
  async logout(req, res) {
    return sendSuccess(res, { message: 'Logged out successfully' }, 200);
  }

  /**
   * Verify JWT token endpoint handler
   * POST /api/auth/verify-token
   */
  async verifyToken(req, res) {
    try {
      const authHeader = req.headers.authorization;
      const headerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
      const token = req.body.token || headerToken;

      const result = await this.authService.verifyJwtToken(token);
      return sendSuccess(res, result, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Refresh JWT token endpoint handler
   * POST /api/auth/refresh-token
   */
  async refreshToken(req, res) {
    try {
      const authHeader = req.headers.authorization;
      const headerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
      const token = req.body.refreshToken || req.body.token || headerToken;

      const result = await this.authService.refreshJwtToken(token);
      return sendSuccess(res, result, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Forgot password endpoint handler
   * POST /api/auth/forgot-password
   */
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;
      
      const result = await this.authService.initiatePasswordReset(email);
      
      // Always return success to prevent user enumeration
      return sendSuccess(res, {
        message: 'If the email exists, a password reset link has been sent'
      }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Reset password endpoint handler
   * POST /api/auth/reset-password
   */
  async resetPassword(req, res) {
    try {
      const { token, newPassword } = req.body;
      
      await this.authService.resetPassword(token, newPassword);
      
      return sendSuccess(res, {
        message: 'Password has been reset successfully'
      }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Validate reset token endpoint handler
   * POST /api/auth/validate-reset-token
   */
  async validateResetToken(req, res) {
    try {
      const { token } = req.body;
      
      const result = await this.authService.validateResetToken(token);
      
      return sendSuccess(res, result, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get current user endpoint handler
   * GET /api/auth/me
   */
  async getCurrentUser(req, res) {
    try {
      // User data is already attached by authenticateToken middleware
      const userId = req.user.userID;
      
      // Fetch full user details from database
      const authRepository = this.authService.authRepository;
      const user = await authRepository.findById(userId);
      
      if (!user) {
        throw new NotFoundError('User');
      }
      
      // Return safe user data (no password hash)
      return sendSuccess(res, {
        userID: user.userID,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        status: user.status,
        lastLogin: user.lastLogin
      }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = AuthController;
