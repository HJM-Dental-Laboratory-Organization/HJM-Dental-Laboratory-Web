const express = require('express');
const ClinicController = require('./clinic.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const { authenticateToken } = require('../../shared/middleware/auth.middleware');
const {
  createClinicSchema,
  updateClinicSchema
} = require('./clinic.validator');

const router = express.Router();
const clinicController = new ClinicController();

/**
 * POST /api/clinics
 * Create new clinic
 * Requires authentication
 * Validates: Requirements 25.1, 25.2
 */
router.post(
  '/',
  authenticateToken,
  validateBody(createClinicSchema),
  (req, res) => clinicController.createClinic(req, res)
);

/**
 * GET /api/clinics
 * Get all clinics with optional filtering
 * Requires authentication
 * Validates: Requirement 25.3
 */
router.get(
  '/',
  authenticateToken,
  (req, res) => clinicController.getClinics(req, res)
);

/**
 * GET /api/clinics/:id
 * Get clinic by ID
 * Requires authentication
 * Validates: Requirement 25.4
 */
router.get(
  '/:id',
  authenticateToken,
  (req, res) => clinicController.getClinicById(req, res)
);

/**
 * PUT /api/clinics/:id
 * Update clinic
 * Requires authentication
 * Validates: Requirements 25.5, 25.2
 */
router.put(
  '/:id',
  authenticateToken,
  validateBody(updateClinicSchema),
  (req, res) => clinicController.updateClinic(req, res)
);

/**
 * DELETE /api/clinics/:id
 * Delete clinic (checks for dependent clients)
 * Requires authentication
 * Validates: Requirements 25.6, 25.7
 */
router.delete(
  '/:id',
  authenticateToken,
  (req, res) => clinicController.deleteClinic(req, res)
);

module.exports = router;
