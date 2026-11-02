const PaymentRepository = require('./payment.repository');
const JobOrderRepository = require('../jobOrders/jobOrder.repository');
const logger = require('../../shared/utils/logger');
const {
  ValidationError,
  NotFoundError
} = require('../../shared/utils/errors');

/**
 * Payment service for payment management business logic
 * Validates: Requirements 10.1-10.6, 26.2
 */
class PaymentService {
  constructor() {
    this.paymentRepository = new PaymentRepository();
    this.jobOrderRepository = new JobOrderRepository();
  }

  /**
   * Create new payment (validate job order exists)
   * @param {Object} paymentData - Payment data
   * @returns {Promise<Object>}
   */
  async createPayment(paymentData) {
    try {
      // Validate job order exists
      const jobOrder = await this.jobOrderRepository.findById(paymentData.jobOrderID);
      if (!jobOrder) {
        throw new ValidationError('Job order not found');
      }

      // Set defaults
      const payment = {
        jobOrderID: paymentData.jobOrderID,
        amount: paymentData.amount,
        status: paymentData.status || 'pending',
        paymentDate: paymentData.paymentDate || new Date(),
        notes: paymentData.notes || null
      };

      // Create payment
      const createdPayment = await this.paymentRepository.create(payment);

      logger.info('Payment created', {
        paymentId: createdPayment.paymentID,
        jobOrderId: paymentData.jobOrderID,
        amount: paymentData.amount,
        status: payment.status
      });

      return createdPayment;
    } catch (error) {
      logger.error('Create payment error', {
        paymentData,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get payments with filtering
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>}
   */
  async getPayments(filters = {}) {
    try {
      let payments = [];

      // Apply filters
      if (filters.jobOrderID) {
        payments = await this.paymentRepository.findByJobOrderId(filters.jobOrderID);
      } else if (filters.status) {
        payments = await this.paymentRepository.findByStatus(filters.status);
      } else if (filters.startDate && filters.endDate) {
        payments = await this.paymentRepository.findByDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      } else {
        payments = await this.paymentRepository.findAll();
      }

      logger.info('Retrieved payments', {
        count: payments.length,
        filters
      });

      return payments;
    } catch (error) {
      logger.error('Get payments error', {
        filters,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get payment by ID
   * @param {number} paymentId - Payment ID
   * @returns {Promise<Object>}
   */
  async getPaymentById(paymentId) {
    try {
      const payment = await this.paymentRepository.findById(paymentId);

      if (!payment) {
        throw new NotFoundError('Payment not found');
      }

      return payment;
    } catch (error) {
      logger.error('Get payment by ID error', {
        paymentId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update payment status
   * @param {number} paymentId - Payment ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>}
   */
  async updatePaymentStatus(paymentId, updateData) {
    try {
      // Check if payment exists
      const payment = await this.paymentRepository.findById(paymentId);

      if (!payment) {
        throw new NotFoundError('Payment not found');
      }

      // Trim string fields if present
      if (updateData.notes !== undefined) {
        updateData.notes = updateData.notes?.trim() || null;
      }

      // Update payment
      const updatedPayment = await this.paymentRepository.update(paymentId, updateData);

      logger.info('Payment updated', {
        paymentId,
        updateData
      });

      return updatedPayment;
    } catch (error) {
      logger.error('Update payment error', {
        paymentId,
        updateData,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Delete payment
   * @param {number} paymentId - Payment ID
   * @returns {Promise<boolean>}
   */
  async deletePayment(paymentId) {
    try {
      const payment = await this.paymentRepository.findById(paymentId);
      if (!payment) {
        throw new NotFoundError('Payment not found');
      }

      const success = await this.paymentRepository.delete(paymentId);
      if (success) {
        logger.info('Payment deleted', { paymentId });
      }
      return success;
    } catch (error) {
      logger.error('Delete payment error', {
        paymentId,
        error: error.message
      });
      throw error;
    }
  }
}

module.exports = PaymentService;
