const JobOrderRepository = require('./jobOrder.repository');
const ClientRepository = require('../clients/client.repository');
const logger = require('../../shared/utils/logger');
const { getPool } = require('../../shared/database/connection');
const {
  sendNewCaseAdminEmail,
  sendCaseStatusEmail,
  resolveClientEmail,
  resolveAdminEmails,
} = require('../../shared/utils/mailer');
const {
  ValidationError,
  NotFoundError
} = require('../../shared/utils/errors');

const toMysqlDate = (val) => {
  if (!val) return null;
  const d = val instanceof Date ? val : new Date(val);
  return isNaN(d.getTime()) ? null : d;
};

/**
 * Job order service for job order management business logic
 * Validates: Requirements 6.1-6.10, 26.1
 */
class JobOrderService {
  constructor() {
    this.jobOrderRepository = new JobOrderRepository();
    this.clientRepository = new ClientRepository();
  }

  /**
   * Create new job order (validate client exists, set defaults)
   * @param {Object} jobOrderData - Job order data
   * @returns {Promise<Object>}
   */
  async createJobOrder(jobOrderData) {
    try {
      // Validate client exists
      const client = await this.clientRepository.findById(jobOrderData.clientID);
      if (!client) {
        throw new ValidationError('Client not found');
      }

      // Set defaults
      const orderData = {
        clientID: jobOrderData.clientID,
        caseID: jobOrderData.caseID || null,
        technicianID: jobOrderData.technicianID || null,
        patientName: jobOrderData.patientName || null,
        dateAdded: toMysqlDate(jobOrderData.dateAdded) || new Date(),
        jobOrderStatus: jobOrderData.jobOrderStatus || 'new',
        jobOrderDescription: jobOrderData.jobOrderDescription || null,
        jobOrderQuantity: jobOrderData.jobOrderQuantity || 1,
        dueDate: toMysqlDate(jobOrderData.dueDate),
        note: jobOrderData.note || null,
        remarks: jobOrderData.remarks || null
      };

      // Create job order
      const jobOrder = await this.jobOrderRepository.create(orderData);

      const pool = getPool();
      resolveAdminEmails(pool)
        .then((admins) =>
          Promise.all(
            admins.map((to) =>
              sendNewCaseAdminEmail({
                to,
                jobOrderID: jobOrder.jobOrderID,
                patientName: jobOrder.patientName,
                clinicName: client.clientName,
                description: jobOrder.jobOrderDescription,
                dueDate: jobOrder.dueDate,
              })
            )
          )
        )
        .catch((err) =>
          logger.warn('[JobOrderService] Admin email failed', {
            jobOrderID: jobOrder.jobOrderID,
            error: err.message,
          })
        );

      resolveClientEmail(pool, jobOrder.clientID)
        .then((to) =>
          sendCaseStatusEmail({
            to,
            jobOrderID: jobOrder.jobOrderID,
            patientName: jobOrder.patientName,
            description: jobOrder.jobOrderDescription,
            status: 'new',
            dueDate: jobOrder.dueDate,
            remarks: jobOrder.remarks,
          })
        )
        .catch((err) =>
          logger.warn('[JobOrderService] Client intake email failed', {
            jobOrderID: jobOrder.jobOrderID,
            error: err.message,
          })
        );

      logger.info('Job order created', {
        jobOrderId: jobOrder.jobOrderID,
        clientId: jobOrderData.clientID,
        status: orderData.jobOrderStatus
      });

      return jobOrder;
    } catch (error) {
      logger.error('Create job order error', {
        jobOrderData,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get job orders with filtering (status, client, date range)
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>}
   */
  async getJobOrders(filters = {}) {
    try {
      let jobOrders = [];

      // Apply filters (use SQL LIMIT/OFFSET when pagination params are provided)
      if (filters.limit !== undefined || filters.offset !== undefined) {
        jobOrders = await this.jobOrderRepository.findPaged({
          clientID: filters.clientID,
          status: filters.status,
          limit: filters.limit,
          offset: filters.offset,
        });
      } else if (filters.clientID) {
        jobOrders = await this.jobOrderRepository.findByClientId(filters.clientID);
      } else if (filters.status) {
        jobOrders = await this.jobOrderRepository.findByStatus(filters.status);
      } else if (filters.startDate && filters.endDate) {
        jobOrders = await this.jobOrderRepository.findByDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      } else {
        jobOrders = await this.jobOrderRepository.findActiveAll();
      }

      logger.info('Retrieved job orders', {
        count: jobOrders.length,
        filters
      });

      return jobOrders;
    } catch (error) {
      logger.error('Get job orders error', {
        filters,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get job order by ID
   * @param {number} jobOrderId - Job order ID
   * @returns {Promise<Object>}
   */
  async getJobOrderById(jobOrderId) {
    try {
      const jobOrder = await this.jobOrderRepository.findById(jobOrderId);

      if (!jobOrder) {
        throw new NotFoundError('Job order not found');
      }

      return jobOrder;
    } catch (error) {
      logger.error('Get job order by ID error', {
        jobOrderId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update job order
   * @param {number} jobOrderId - Job order ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>}
   */
  async updateJobOrder(jobOrderId, updateData) {
    try {
      // Check if job order exists
      const jobOrder = await this.jobOrderRepository.findById(jobOrderId);

      if (!jobOrder) {
        throw new NotFoundError('Job order not found');
      }

      // If client ID is being updated, validate it exists
      if (updateData.clientID !== undefined) {
        const client = await this.clientRepository.findById(updateData.clientID);
        if (!client) {
          throw new ValidationError('Client not found');
        }
      }

      // Trim string fields if present
      if (updateData.patientName !== undefined) {
        updateData.patientName = updateData.patientName?.trim() || null;
      }
      if (updateData.jobOrderDescription !== undefined) {
        updateData.jobOrderDescription = updateData.jobOrderDescription?.trim() || null;
      }
      if (updateData.note !== undefined) {
        updateData.note = updateData.note?.trim() || null;
      }
      if (updateData.remarks !== undefined) {
        updateData.remarks = updateData.remarks?.trim() || null;
      }
      if (updateData.dateAdded !== undefined) {
        updateData.dateAdded = toMysqlDate(updateData.dateAdded);
      }
      if (updateData.dueDate !== undefined) {
        updateData.dueDate = toMysqlDate(updateData.dueDate);
      }
      if (updateData.completionDate !== undefined) {
        updateData.completionDate = toMysqlDate(updateData.completionDate);
      }

      // Update job order
      const updatedJobOrder = await this.jobOrderRepository.update(jobOrderId, updateData);

      const nextStatus = String(updateData.jobOrderStatus || '').toLowerCase();
      if (
        nextStatus &&
        nextStatus !== String(jobOrder.jobOrderStatus || '').toLowerCase() &&
        ['in-progress', 'accepted', 'completed', 'declined'].includes(nextStatus)
      ) {
        resolveClientEmail(getPool(), updatedJobOrder.clientID)
          .then((to) =>
            sendCaseStatusEmail({
              to,
              jobOrderID: updatedJobOrder.jobOrderID,
              patientName: updatedJobOrder.patientName,
              description: updatedJobOrder.jobOrderDescription,
              status: nextStatus,
              dueDate: updatedJobOrder.dueDate,
              remarks: updatedJobOrder.remarks,
            })
          )
          .catch((err) =>
          logger.warn('[JobOrderService] {SendEmail}: email failed', {
            error: err.message,
          })
        );
      }

      logger.info('Job order updated', {
        jobOrderId,
        updateData
      });

      return updatedJobOrder;
    } catch (error) {
      logger.error('Update job order error', {
        jobOrderId,
        updateData,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Delete job order
   * @param {number} jobOrderId - Job order ID
   * @returns {Promise<boolean>}
   */
  async deleteJobOrder(jobOrderId) {
    try {
      // Check if job order exists
      const jobOrder = await this.jobOrderRepository.findById(jobOrderId);

      if (!jobOrder) {
        throw new NotFoundError('Job order not found');
      }

      // Delete job order
      const success = await this.jobOrderRepository.softDelete(jobOrderId);

      if (success) {
        logger.info('Job order deleted', {
          jobOrderId
        });
      }

      return success;
    } catch (error) {
      logger.error('Delete job order error', {
        jobOrderId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get recent job orders
   * @param {number} limit - Max number of records
   * @returns {Promise<Array>}
   */
  async getRecentJobOrders(limit = 5) {
    try {
      return await this.jobOrderRepository.findAll({}, {
        orderBy: 'dateAdded DESC, jobOrderID DESC',
        limit
      });
    } catch (error) {
      logger.error('Get recent job orders error', {
        limit,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update job order status
   * @param {number} jobOrderId - Job order ID
   * @param {string} status - New status
   * @returns {Promise<Object>}
   */
  async updateJobOrderStatus(jobOrderId, status) {
    const updateData = { jobOrderStatus: status };
    if (status === 'completed') {
      updateData.completionDate = new Date();
    }
    return this.updateJobOrder(jobOrderId, updateData);
  }
}

module.exports = JobOrderService;
