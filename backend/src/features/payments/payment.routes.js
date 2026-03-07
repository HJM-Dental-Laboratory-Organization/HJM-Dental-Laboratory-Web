const express = require('express');
const PaymentController = require('./payment.controller');
const { validateBody } = require('../../shared/middleware/validator.middleware');
const { authenticateToken } = require('../../shared/middleware/auth.middleware');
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
  (req, res) => paymentController.getPayments(req, res)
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
  validateBody(updatePaymentSchema),
  (req, res) => paymentController.updatePayment(req, res)
);

module.exports = router;
