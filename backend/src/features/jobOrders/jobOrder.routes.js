const express = require('express');
const JobOrderController = require('./jobOrder.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const { idempotency } = require('../../shared/middleware/idempotency.middleware');
const {
  authenticateToken,
  requireCaseWrite,
  requireRole,
} = require('../../shared/middleware/auth.middleware');
const { CASE_WRITE_ROLES, CLIENT_ROLES } = require('../../shared/constants/roles');
const {
  createJobOrderSchema,
  updateJobOrderSchema,
  cancelJobOrderSchema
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
  requireRole([...CASE_WRITE_ROLES, ...CLIENT_ROLES]),
  idempotency,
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
 * GET /api/joborders/recent
 * Get recent job orders
 * Requires authentication
 */
router.get(
  '/recent',
  authenticateToken,
  (req, res) => jobOrderController.getRecentJobOrders(req, res)
);

/**
 * GET /api/joborders/client/:clientId
 * Get job orders by client ID
 * Requires authentication
 */
router.get(
  '/client/:clientId',
  authenticateToken,
  (req, res) => jobOrderController.getJobOrdersByClient(req, res)
);

/**
 * GET /api/joborders/status/:status
 * Get job orders by status
 * Requires authentication
 */
router.get(
  '/status/:status',
  authenticateToken,
  (req, res) => jobOrderController.getJobOrdersByStatus(req, res)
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
 * PUT /api/joborders/:id/status
 * Update job order status
 * Requires authentication
 */
router.post(
  '/:id/cancel',
  authenticateToken,
  requireRole([...CASE_WRITE_ROLES, ...CLIENT_ROLES]),
  validateBody(cancelJobOrderSchema),
  (req, res) => jobOrderController.cancelJobOrder(req, res)
);

router.put(
  '/:id/status',
  authenticateToken,
  requireCaseWrite,
  (req, res) => jobOrderController.updateJobOrderStatus(req, res)
);

/**
 * PATCH /api/joborders/:id/status
 * Update job order status
 * Requires authentication
 */
router.patch(
  '/:id/status',
  authenticateToken,
  requireCaseWrite,
  (req, res) => jobOrderController.updateJobOrderStatus(req, res)
);

/**
 * PUT /api/joborders/:id
 * Update job order
 * Requires authentication
 * Validates: Requirements 6.4, 6.5, 6.6, 6.9
 */
router.post(
  '/:id/cancel',
  authenticateToken,
  requireRole([...CASE_WRITE_ROLES, ...CLIENT_ROLES]),
  validateBody(cancelJobOrderSchema),
  (req, res) => jobOrderController.cancelJobOrder(req, res)
);

router.put(
  '/:id',
  authenticateToken,
  requireCaseWrite,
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
  requireCaseWrite,
  (req, res) => jobOrderController.deleteJobOrder(req, res)
);

module.exports = router;
