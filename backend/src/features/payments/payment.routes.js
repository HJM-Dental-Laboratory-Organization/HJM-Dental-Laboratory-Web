const express = require('express');
const PaymentController = require('./payment.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const { idempotency } = require('../../shared/middleware/idempotency.middleware');
const {
  authenticateToken,
  requireLabRead,
  requireCaseWrite,
} = require('../../shared/middleware/auth.middleware');
const {
  createPaymentSchema,
  updatePaymentSchema
} = require('./payment.validator');

const router = express.Router();
const paymentController = new PaymentController();

/**
 * POST /api/payments
 * Create new payment
 * Requires authentication
 * Validates: Requirements 10.1-10.5
 */
router.post(
  '/',
  authenticateToken,
  requireCaseWrite,
  idempotency,
  validateBody(createPaymentSchema),
  (req, res) => paymentController.createPayment(req, res)
);

/**
 * GET /api/payments
 * Get all payments with optional filtering
 * Requires authentication
 * Validates: Requirement 10.4
 */
router.get(
  '/',
  authenticateToken,
  requireLabRead,
  (req, res) => paymentController.getPayments(req, res)
);

/**
 * GET /api/payments/job-order/:jobOrderId
 * Get payments by job order ID
 * Requires authentication
 */
router.get(
  '/job-order/:jobOrderId',
  authenticateToken,
  requireLabRead,
  (req, res) => paymentController.getPaymentsByJobOrder(req, res)
);

/**
 * GET /api/payments/:id
 * Get payment by ID
 * Requires authentication
 * Validates: Requirement 10.1
 */
router.get(
  '/:id',
  authenticateToken,
  requireLabRead,
  (req, res) => paymentController.getPaymentById(req, res)
);

/**
 * PUT /api/payments/:id
 * Update payment
 * Requires authentication
 * Validates: Requirements 10.2, 10.3, 10.5
 */
router.put(
  '/:id',
  authenticateToken,
  requireCaseWrite,
  validateBody(updatePaymentSchema),
  (req, res) => paymentController.updatePayment(req, res)
);

/**
 * PUT /api/payments/:id/status
 * Update payment status
 * Requires authentication
 */
router.put(
  '/:id/status',
  authenticateToken,
  requireCaseWrite,
  validateBody(updatePaymentSchema),
  (req, res) => paymentController.updatePayment(req, res)
);

/**
 * PATCH /api/payments/:id/status
 * Update payment status
 * Requires authentication
 */
router.patch(
  '/:id/status',
  authenticateToken,
  requireCaseWrite,
  validateBody(updatePaymentSchema),
  (req, res) => paymentController.updatePayment(req, res)
);

/**
 * DELETE /api/payments/:id
 * Delete payment
 * Requires authentication
 */
router.delete(
  '/:id',
  authenticateToken,
  requireCaseWrite,
  (req, res) => paymentController.deletePayment(req, res)
);

module.exports = router;
