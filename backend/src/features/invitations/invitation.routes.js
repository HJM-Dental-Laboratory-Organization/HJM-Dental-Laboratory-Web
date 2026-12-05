const express = require('express');
const InvitationController = require('./invitation.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const { authenticateToken, requireSysAdmin } = require('../../shared/middleware/auth.middleware');
const {
  createInvitationSchema,
  validateInvitationSchema
} = require('./invitation.validator');

const router = express.Router();
const invitationController = new InvitationController();

/**
 * POST /api/invitations
 * Create new invitation
 * Admin only
 * Validates: Requirements 11.1, 11.6, 11.7
 */
router.post(
  '/',
  authenticateToken,
  requireSysAdmin,
  validateBody(createInvitationSchema),
  (req, res) => invitationController.createInvitation(req, res)
);

/**
 * GET /api/invitations
 * Get all invitations with optional status filter
 * Admin only
 * Validates: Requirements 11.1, 11.6, 11.7
 */
router.get(
  '/',
  authenticateToken,
  requireSysAdmin,
  (req, res) => invitationController.getInvitations(req, res)
);

/**
 * GET /api/invitations/:id
 * Get invitation by ID
 * Admin only
 * Validates: Requirements 11.1, 11.6, 11.7
 */
router.get(
  '/:id',
  authenticateToken,
  requireSysAdmin,
  (req, res) => invitationController.getInvitationById(req, res)
);

/**
 * DELETE /api/invitations/:id
 * Delete invitation
 * Admin only
 * Validates: Requirements 11.1, 11.6, 11.7
 */
router.delete(
  '/:id',
  authenticateToken,
  requireSysAdmin,
  (req, res) => invitationController.deleteInvitation(req, res)
);

/**
 * POST /api/invitations/validate
 * Validate invitation code
 * Public endpoint for registration flow
 */
router.post(
  '/validate',
  validateBody(validateInvitationSchema),
  (req, res) => invitationController.validateInvitation(req, res)
);

/**
 * POST /api/invitations/verify
 * Alias for /validate used by frontend constants
 */
router.post(
  '/verify',
  validateBody(validateInvitationSchema),
  (req, res) => invitationController.validateInvitation(req, res)
);

module.exports = router;
