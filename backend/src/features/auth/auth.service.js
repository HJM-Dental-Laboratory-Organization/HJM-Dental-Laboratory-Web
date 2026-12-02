const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const AuthRepository = require('./auth.repository');
const logger = require('../../shared/utils/logger');
const { sendPasswordResetEmail } = require('../../shared/utils/mailer');
const {
  AuthenticationError,
  ValidationError,
  NotFoundError,
  ConflictError
} = require('../../shared/utils/errors');

/**
 * Auth service for authentication business logic
 * Validates: Requirements 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 9.1, 9.2, 9.4, 9.5
 */
class AuthService {
  constructor() {
    this.authRepository = new AuthRepository();
    this.bcryptRounds = 10;
    this.jwtSecret = process.env.JWT_SECRET;
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN || '7d';
    this.resetTokenExpiryHours = 1;
  }

  /**
   * Authenticate user with email and password
   * @param {string} email - User email
   * @param {string} password - Plain text password
   * @returns {Promise<{token: string, user: Object}>}
   */
  async login(email, password) {
    try {
      // Normalize email
      const normalizedEmail = email.trim().toLowerCase();

      // Find user by email
      const user = await this.authRepository.findByEmail(normalizedEmail);

      if (!user) {
        // Generic message to prevent user enumeration
        throw new AuthenticationError('Invalid credentials');
      }

      // Check user status
      if (user.status !== 'active') {
        throw new AuthenticationError('Account is not active');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password_hash);

      if (!isPasswordValid) {
        logger.warn('Failed login attempt', {
          email: normalizedEmail,
          userId: user.userID
        });
        throw new AuthenticationError('Invalid credentials');
      }

      // Update last login
      await this.authRepository.updateLastLogin(user.userID);

      // Generate JWT token
      const token = this.generateToken({
        userID: user.userID,
        email: user.email,
        role: user.role,
        clientID: user.clientID || null,
        clinicID: user.clinicID || null
      });

      logger.info('User logged in successfully', {
        userId: user.userID,
        email: user.email
      });

      // Return token and safe user data (no password hash)
      return {
        token,
        user: {
          userID: user.userID,
          username: user.username,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          status: user.status,
          clientID: user.clientID || null,
          clinicID: user.clinicID || null
        }
      };
    } catch (error) {
      logger.error('Login error', {
        email,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Register new user with invitation code
   * @param {Object} userData - User registration data
   * @returns {Promise<{token: string, user: Object}>}
   */
  async register(userData) {
    try {
      const name = userData.name || userData.fullName;
      const email = userData.email;
      const password = userData.password;
      const inviteCode = userData.inviteCode || userData.invitationCode;
      const requestedUsername = userData.username;

      // Normalize email
      const normalizedEmail = email.trim().toLowerCase();

      // Validate invitation code
      const invitation = await this.authRepository.findInvitationByToken(inviteCode);

      if (!invitation) {
        throw new ValidationError('Invalid invitation code');
      }

      if (invitation.status !== 'pending') {
        throw new ValidationError('Invitation code has already been used or expired');
      }

      // Check if invitation is expired
      if (new Date() > new Date(invitation.expiresAt)) {
        throw new ValidationError('Invitation code has expired');
      }

      // Check if email already exists
      const existingUser = await this.authRepository.findByEmail(normalizedEmail);
      if (existingUser) {
        throw new ConflictError('Email is already registered');
      }

      // Determine username: use requested username if provided, otherwise generate from email
      const baseUsername = requestedUsername ? requestedUsername.trim() : normalizedEmail.split('@')[0];
      let username = baseUsername;
      let counter = 1;

      // Ensure username is unique
      while (await this.authRepository.findByUsername(username)) {
        username = `${baseUsername}${counter}`;
        counter++;
      }

      // Hash password
      const password_hash = await bcrypt.hash(password, this.bcryptRounds);

      // Create user
      const newUser = await this.authRepository.create({
        username,
        email: normalizedEmail,
        password_hash,
        fullName: name,
        role: invitation.role || 'staff',
        status: 'active'
      });

      // Mark invitation as accepted
      await this.authRepository.markInvitationAccepted(
        invitation.invitationID,
        newUser.userID
      );

      // Generate JWT token
      const token = this.generateToken({
        userID: newUser.userID,
        email: newUser.email,
        role: newUser.role
      });

      logger.info('User registered successfully', {
        userId: newUser.userID,
        email: newUser.email
      });

      // Return token and safe user data
      return {
        token,
        user: {
          userID: newUser.userID,
          username: newUser.username,
          email: newUser.email,
          fullName: newUser.fullName,
          role: newUser.role,
          status: newUser.status
        }
      };
    } catch (error) {
      logger.error('Registration error', {
        email: userData.email,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Initiate password reset process
   * @param {string} email - User email
   * @returns {Promise<{token: string, resetLink: string}>}
   */
  async initiatePasswordReset(email) {
    try {
      // Normalize email
      const normalizedEmail = email.trim().toLowerCase();

      // Find user by email
      const user = await this.authRepository.findByEmail(normalizedEmail);

      if (!user) {
        // Don't reveal if email exists - return success anyway
        logger.warn('Password reset requested for non-existent email', {
          email: normalizedEmail
        });
        // Return fake token to prevent user enumeration
        return {
          token: 'fake-token',
          resetLink: 'fake-link'
        };
      }

      // Generate reset token
      const token = crypto.randomBytes(32).toString('hex');

      // Set expiration (1 hour from now)
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + this.resetTokenExpiryHours);

      // Store reset token
      await this.authRepository.createPasswordResetToken(
        user.userID,
        token,
        expiresAt
      );

      // Generate reset link (frontend URL would be configured)
      const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;

      await sendPasswordResetEmail({
        to: user.email,
        resetLink
      });

      logger.info('Password reset initiated', {
        userId: user.userID,
        email: user.email
      });

      return {
        token,
        resetLink
      };
    } catch (error) {
      logger.error('Password reset initiation error', {
        email,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Reset user password with token
   * @param {string} token - Reset token
   * @param {string} newPassword - New password
   * @returns {Promise<boolean>}
   */
  async resetPassword(token, newPassword) {
    try {
      // Find reset token
      const resetToken = await this.authRepository.findPasswordResetToken(token);

      if (!resetToken) {
        throw new ValidationError('Invalid or expired reset token');
      }

      // Check if token is expired
      if (new Date() > new Date(resetToken.expiresAt)) {
        throw new ValidationError('Reset token has expired');
      }

      // Hash new password
      const password_hash = await bcrypt.hash(newPassword, this.bcryptRounds);

      // Update password
      await this.authRepository.updatePassword(resetToken.userID, password_hash);

      // Mark token as used
      await this.authRepository.markPasswordResetTokenUsed(token);

      logger.info('Password reset successfully', {
        userId: resetToken.userID
      });

      return true;
    } catch (error) {
      logger.error('Password reset error', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Validate reset token
   * @param {string} token - Reset token
   * @returns {Promise<{valid: boolean, email?: string}>}
   */
  async validateResetToken(token) {
    try {
      // Find reset token
      const resetToken = await this.authRepository.findPasswordResetToken(token);

      if (!resetToken) {
        return { valid: false };
      }

      // Check if token is expired
      if (new Date() > new Date(resetToken.expiresAt)) {
        return { valid: false };
      }

      // Get user email
      const user = await this.authRepository.findById(resetToken.userID);

      if (!user) {
        return { valid: false };
      }

      return {
        valid: true,
        email: user.email
      };
    } catch (error) {
      logger.error('Token validation error', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Generate JWT token
   * @param {Object} payload - Token payload
   * @returns {string} JWT token
   */
  generateToken(payload) {
    if (!this.jwtSecret) {
      throw new Error('JWT_SECRET environment variable not set');
    }

    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn
    });
  }

  /**
   * Verify JWT token and return decoded user data
   * @param {string} token - JWT token
   * @returns {Promise<{valid: boolean, user?: Object}>}
   */
  async verifyJwtToken(token) {
    if (!token || !this.jwtSecret) {
      return { valid: false };
    }

    try {
      const decoded = jwt.verify(token, this.jwtSecret);
      const user = await this.authRepository.findById(decoded.userID);
      if (!user || user.status !== 'active') {
        return { valid: false };
      }

      return {
        valid: true,
        user: {
          userID: user.userID,
          username: user.username,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
          status: user.status,
          clientID: user.clientID || null,
          clinicID: user.clinicID || null
        }
      };
    } catch (error) {
      return { valid: false };
    }
  }

  /**
   * Refresh JWT token
   * @param {string} token - Existing JWT or refresh token
   * @returns {Promise<{token: string, user: Object}>}
   */
  async refreshJwtToken(token) {
    const verification = await this.verifyJwtToken(token);
    if (!verification.valid || !verification.user) {
      throw new AuthenticationError('Invalid or expired token');
    }

    const newToken = this.generateToken({
      userID: verification.user.userID,
      email: verification.user.email,
      role: verification.user.role
    });

    return {
      token: newToken,
      user: verification.user
    };
  }
}

module.exports = AuthService;
