const PaymentService = require('./payment.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const logger = require('../../shared/utils/logger');

/**
 * Payment controller for handling payment endpoints
 * Validates: Requirements 10.1-10.5
 */
class PaymentController {
  constructor() {
    this.paymentService = new PaymentService();
  }

  /**
   * Create payment endpoint handler
   * POST /api/payments
   */
  async createPayment(req, res) {
    try {
      const paymentData = req.body;
      
      const payment = await this.paymentService.createPayment(paymentData);
      
      return sendSuccess(res, payment, 201);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get all payments endpoint handler
   * GET /api/payments
   */
  async getPayments(req, res) {
    try {
      const filters = req.query;
      
      const payments = await this.paymentService.getPayments(filters);
      
      return sendSuccess(res, payments, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get payment by ID endpoint handler
   * GET /api/payments/:id
   */
  async getPaymentById(req, res) {
    try {
      const paymentId = parseInt(req.params.id, 10);
      
      const payment = await this.paymentService.getPaymentById(paymentId);
      
      return sendSuccess(res, payment, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Update payment endpoint handler
   * PUT /api/payments/:id
   */
  async updatePayment(req, res) {
    try {
      const paymentId = parseInt(req.params.id, 10);
      const updateData = req.body;
      
      const payment = await this.paymentService.updatePaymentStatus(paymentId, updateData);
      
      return sendSuccess(res, payment, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get payments by job order ID endpoint handler
   * GET /api/payments/job-order/:jobOrderId
   */
  async getPaymentsByJobOrder(req, res) {
    try {
      const jobOrderID = parseInt(req.params.jobOrderId, 10);
      const payments = await this.paymentService.getPayments({ jobOrderID });
      return sendSuccess(res, payments, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Delete payment endpoint handler
   * DELETE /api/payments/:id
   */
  async deletePayment(req, res) {
    try {
      const paymentId = parseInt(req.params.id, 10);
      await this.paymentService.deletePayment(paymentId);
      return sendSuccess(res, { message: 'Payment deleted successfully' }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = PaymentController;
