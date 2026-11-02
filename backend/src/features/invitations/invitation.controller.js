const InvitationService = require('./invitation.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const logger = require('../../shared/utils/logger');

/**
 * Invitation controller for handling invitation endpoints
 * Validates: Requirements 11.1, 11.6, 11.7
 */
class InvitationController {
  constructor() {
    this.invitationService = new InvitationService();
  }

  /**
   * Create invitation endpoint handler
   * POST /api/invitations
   * Admin only
   */
  async createInvitation(req, res) {
    try {
      const { email } = req.body;
      
      const invitation = await this.invitationService.createInvitation(email);
      
      return sendSuccess(res, invitation, 201);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get all invitations endpoint handler
   * GET /api/invitations
   * Admin only
   */
  async getInvitations(req, res) {
    try {
      const { status } = req.query;
      
      const invitations = await this.invitationService.getInvitations(status);
      
      return sendSuccess(res, invitations, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get invitation by ID endpoint handler
   * GET /api/invitations/:id
   * Admin only
   */
  async getInvitationById(req, res) {
    try {
      const invitationId = parseInt(req.params.id, 10);
      
      const invitation = await this.invitationService.getInvitationById(invitationId);
      
      return sendSuccess(res, invitation, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Delete invitation endpoint handler
   * DELETE /api/invitations/:id
   * Admin only
   */
  async deleteInvitation(req, res) {
    try {
      const invitationId = parseInt(req.params.id, 10);
      
      await this.invitationService.deleteInvitation(invitationId);
      
      return sendSuccess(res, { message: 'Invitation deleted successfully' }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Validate invitation endpoint handler
   * POST /api/invitations/validate
   * Public endpoint for registration flow
   */
  async validateInvitation(req, res) {
    try {
      const code = req.body.code || req.body.token || req.body.invitationCode;
      
      const result = await this.invitationService.validateInvitation(code);
      
      return sendSuccess(res, result, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = InvitationController;
