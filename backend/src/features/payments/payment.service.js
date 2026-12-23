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

      let billingID = paymentData.billingID;
      let isFullyPaid = false;

      if (!billingID) {
        const summary =
          await this.paymentRepository.getBillingSummaryForJobOrder(
            paymentData.jobOrderID,
            paymentData.caseTotal,
            paymentData.status
          );
        billingID = summary.billingID;

        if (summary.totalAmount > 0) {
          if (summary.paidAmount >= summary.totalAmount) {
            throw new ValidationError('Case is already fully paid and closed');
          }
          if (
            summary.paidAmount + Number(paymentData.amount) >
            summary.totalAmount
          ) {
            throw new ValidationError(
              'Payment amount exceeds remaining balance'
            );
          }
          isFullyPaid =
            summary.paidAmount + Number(paymentData.amount) >=
            summary.totalAmount;
        }
      }

      const rawDate = paymentData.paymentDate || new Date();
      const paymentDate =
        rawDate instanceof Date
          ? rawDate.toISOString().split('T')[0]
          : String(rawDate).split('T')[0];

      const payment = {
        billingID,
        paymentMethod: paymentData.paymentMethod || 'cash',
        amountPaid: paymentData.amount,
        paymentDate,
        referenceNumber: paymentData.referenceNumber || null,
        notes: paymentData.notes || null
      };

      const created = await this.paymentRepository.create(payment);

      if (isFullyPaid) {
        await this.paymentRepository.markBillingPaid(billingID);
      }

      logger.info('Payment created', {
        paymentId: created.paymentID,
        jobOrderId: paymentData.jobOrderID,
        amount: paymentData.amount,
        status: paymentData.status || 'pending'
      });

      return {
        ...created,
        jobOrderID: paymentData.jobOrderID,
        amount: Number(created.amountPaid),
        status: paymentData.status || 'pending'
      };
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

      const patch = {};
      if (updateData.amount !== undefined) patch.amountPaid = updateData.amount;
      if (updateData.paymentMethod !== undefined) {
        patch.paymentMethod = updateData.paymentMethod;
      }
      if (updateData.paymentDate !== undefined) {
        patch.paymentDate = String(updateData.paymentDate).split('T')[0];
      }
      if (updateData.referenceNumber !== undefined) {
        patch.referenceNumber = updateData.referenceNumber;
      }
      if (updateData.notes !== undefined) {
        patch.notes = updateData.notes?.trim() || null;
      }

      const updated =
        Object.keys(patch).length > 0
          ? await this.paymentRepository.update(paymentId, patch)
          : payment;

      logger.info('Payment updated', { paymentId, updateData });

      return {
        ...updated,
        jobOrderID: payment.jobOrderID,
        amount: Number(updated.amountPaid),
        status: updateData.status || payment.status || 'pending'
      };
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
