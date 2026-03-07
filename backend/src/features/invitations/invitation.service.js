const crypto = require('crypto');
const InvitationRepository = require('./invitation.repository');
const logger = require('../../shared/utils/logger');
const {
  ValidationError,
  NotFoundError,
  ConflictError
} = require('../../shared/utils/errors');

/**
 * Invitation service for invitation management business logic
 * Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5
 */
class InvitationService {
  constructor() {
    this.invitationRepository = new InvitationRepository();
    this.defaultExpiryDays = 7;
  }

  /**
   * Create new invitation
   * @param {string} email - Email address for invitation
   * @returns {Promise<Object>}
   */
  async createInvitation(email) {
    try {
      // Normalize email
      const normalizedEmail = email.trim().toLowerCase();

      // Check if there's already a pending invitation for this email
      const existingInvitation = await this.invitationRepository.findByEmail(normalizedEmail);
      
      if (existingInvitation && existingInvitation.status === 'pending') {
        const expiresAt = new Date(existingInvitation.expiresAt);
        if (expiresAt > new Date()) {
          throw new ConflictError('An active invitation already exists for this email');
        }
      }

      // Generate unique invitation token (minimum 10 characters)
      const token = this.generateUniqueToken();

      // Set expiration date (7 days from now)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + this.defaultExpiryDays);

      // Create invitation
      const invitation = await this.invitationRepository.create({
        email: normalizedEmail,
        token,
        status: 'pending',
        expiresAt
      });

      logger.info('Invitation created', {
        invitationId: invitation.invitationID,
        email: normalizedEmail
      });

      return invitation;
    } catch (error) {
      logger.error('Create invitation error', {
        email,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Validate invitation token
   * @param {string} token - Invitation token
   * @returns {Promise<{valid: boolean, invitation?: Object}>}
   */
  async validateInvitation(token) {
    try {
      // Find invitation by token
      const invitation = await this.invitationRepository.findByToken(token);

      if (!invitation) {
        return { valid: false };
      }

      // Check if already accepted
      if (invitation.status === 'accepted') {
        return { valid: false, reason: 'Invitation has already been used' };
      }

      // Check if expired
      const expiresAt = new Date(invitation.expiresAt);
      if (expiresAt < new Date()) {
        // Update status to expired
        await this.invitationRepository.update(invitation.invitationID, {
          status: 'expired'
        });
        return { valid: false, reason: 'Invitation has expired' };
      }

      return {
        valid: true,
        invitation: {
          invitationID: invitation.invitationID,
          email: invitation.email,
          token: invitation.token,
          status: invitation.status,
          expiresAt: invitation.expiresAt
        }
      };
    } catch (error) {
      logger.error('Validate invitation error', {
        token,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Mark invitation as accepted
   * @param {number} invitationId - Invitation ID
   * @returns {Promise<boolean>}
   */
  async markAsAccepted(invitationId) {
    try {
      // Find invitation
      const invitation = await this.invitationRepository.findById(invitationId);

      if (!invitation) {
        throw new NotFoundError('Invitation not found');
      }

      // Check if already accepted
      if (invitation.status === 'accepted') {
        throw new ValidationError('Invitation has already been accepted');
      }

      // Mark as accepted
      const success = await this.invitationRepository.markAsAccepted(invitationId);

      if (success) {
        logger.info('Invitation marked as accepted', {
          invitationId
        });
      }

      return success;
    } catch (error) {
      logger.error('Mark invitation as accepted error', {
        invitationId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get all invitations with optional status filter
   * @param {string} status - Optional status filter
   * @returns {Promise<Array>}
   */
  async getInvitations(status = null) {
    try {
      const invitations = await this.invitationRepository.findAllByStatus(status);

      logger.info('Retrieved invitations', {
        count: invitations.length,
        status
      });

      return invitations;
    } catch (error) {
      logger.error('Get invitations error', {
        status,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get invitation by ID
   * @param {number} invitationId - Invitation ID
   * @returns {Promise<Object>}
   */
  async getInvitationById(invitationId) {
    try {
      const invitation = await this.invitationRepository.findById(invitationId);

      if (!invitation) {
        throw new NotFoundError('Invitation not found');
      }

      return invitation;
    } catch (error) {
      logger.error('Get invitation by ID error', {
        invitationId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Delete invitation
   * @param {number} invitationId - Invitation ID
   * @returns {Promise<boolean>}
   */
  async deleteInvitation(invitationId) {
    try {
      // Check if invitation exists
      const invitation = await this.invitationRepository.findById(invitationId);

      if (!invitation) {
        throw new NotFoundError('Invitation not found');
      }

      // Prevent deletion of accepted invitations
      if (invitation.status === 'accepted') {
        throw new ValidationError('Cannot delete accepted invitations');
      }

      // Delete invitation
      const success = await this.invitationRepository.delete(invitationId);

      if (success) {
        logger.info('Invitation deleted', {
          invitationId
        });
      }

      return success;
    } catch (error) {
      logger.error('Delete invitation error', {
        invitationId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Generate unique invitation token
   * @returns {string} Unique token (minimum 10 characters)
   */
  generateUniqueToken() {
    // Generate 16 random bytes and convert to hex (32 characters)
    // Then take first 12 characters to ensure minimum 10 characters
    return crypto.randomBytes(8).toString('hex').toUpperCase();
  }
}

module.exports = InvitationService;
