const express = require('express');
const JobOrderController = require('./jobOrder.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const { authenticateToken } = require('../../shared/middleware/auth.middleware');
const {
  createJobOrderSchema,
  updateJobOrderSchema
} = require('./jobOrder.validator');

const router = express.Router();
const jobOrderController = new JobOrderController();

/**
 * POST /api/joborders
 * Create new job order
 * Requires authentication
 * Validates: Requirements 6.1-6.6
 */
router.post(
  '/',
  authenticateToken,
  validateBody(createJobOrderSchema),
  (req, res) => jobOrderController.createJobOrder(req, res)
);

/**
 * GET /api/joborders
 * Get all job orders with optional filtering
 * Requires authentication
 * Validates: Requirement 6.8
 */
router.get(
  '/',
  authenticateToken,
  (req, res) => jobOrderController.getJobOrders(req, res)
);

/**
 * GET /api/joborders/:id
 * Get job order by ID
 * Requires authentication
 * Validates: Requirement 6.1
 */
router.get(
  '/:id',
  authenticateToken,
  (req, res) => jobOrderController.getJobOrderById(req, res)
);

/**
 * PUT /api/joborders/:id
 * Update job order
 * Requires authentication
 * Validates: Requirements 6.4, 6.5, 6.6, 6.9
 */
router.put(
  '/:id',
  authenticateToken,
  validateBody(updateJobOrderSchema),
  (req, res) => jobOrderController.updateJobOrder(req, res)
);

/**
 * DELETE /api/joborders/:id
 * Delete job order
 * Requires authentication
 * Validates: Requirement 6.10
 */
router.delete(
  '/:id',
  authenticateToken,
  (req, res) => jobOrderController.deleteJobOrder(req, res)
);

module.exports = router;
