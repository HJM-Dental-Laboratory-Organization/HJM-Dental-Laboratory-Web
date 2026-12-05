const JobOrderService = require('./jobOrder.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const { broadcastJobOrderEvent } = require('../../shared/utils/eventStream');
const { recordAudit } = require('../../shared/utils/auditLog');
const { isClientRole } = require('../../shared/constants/roles');
const { AuthorizationError, NotFoundError } = require('../../shared/utils/errors');
const logger = require('../../shared/utils/logger');

/**
 * Job order controller for handling job order endpoints
 * Validates: Requirements 6.1-6.10
 */
class JobOrderController {
  constructor() {
    this.jobOrderService = new JobOrderService();
  }

  /**
   * Create job order endpoint handler
   * POST /api/joborders
   */
  async createJobOrder(req, res) {
    try {
      const jobOrderData = { ...req.body };
      if (isClientRole(req.user) && req.user?.clientID) {
        jobOrderData.clientID = Number(req.user.clientID);
      }

      const jobOrder = await this.jobOrderService.createJobOrder(jobOrderData);
      broadcastJobOrderEvent('joborder:created', jobOrder);
      recordAudit({
        req,
        action: 'joborder.create',
        tableName: 'joborder',
        recordID: jobOrder.jobOrderID,
        description: `Created Case #${jobOrder.jobOrderID}`,
        changes: { status: jobOrder.jobOrderStatus, clientID: jobOrder.clientID },
      });

      return sendSuccess(res, jobOrder, 201);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get all job orders endpoint handler
   * GET /api/joborders
   */
  async getJobOrders(req, res) {
    try {
      const filters = { ...req.query };
      if (isClientRole(req.user) && req.user?.clientID) {
        filters.clientID = Number(req.user.clientID);
      }

      const jobOrders = await this.jobOrderService.getJobOrders(filters);

      return sendSuccess(res, jobOrders, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get recent job orders endpoint handler
   * GET /api/joborders/recent
   */
  async getRecentJobOrders(req, res) {
    try {
      const limit = parseInt(req.query.limit, 10) || 5;
      const jobOrders = await this.jobOrderService.getRecentJobOrders(limit);
      return sendSuccess(res, jobOrders, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get job orders by client ID endpoint handler
   * GET /api/joborders/client/:clientId
   */
  async getJobOrdersByClient(req, res) {
    try {
      const clientID = parseInt(req.params.clientId, 10);
      if (isClientRole(req.user) && Number(req.user?.clientID) !== clientID) {
        throw new AuthorizationError('Access denied');
      }
      const jobOrders = await this.jobOrderService.getJobOrders({ clientID });
      return sendSuccess(res, jobOrders, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get job orders by status endpoint handler
   * GET /api/joborders/status/:status
   */
  async getJobOrdersByStatus(req, res) {
    try {
      const { status } = req.params;
      const filters = { status };
      if (isClientRole(req.user) && req.user?.clientID) {
        filters.clientID = Number(req.user.clientID);
      }
      const jobOrders = await this.jobOrderService.getJobOrders(filters);
      return sendSuccess(res, jobOrders, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Update job order status endpoint handler
   * PUT/PATCH /api/joborders/:id/status
   */
  async updateJobOrderStatus(req, res) {
    try {
      const jobOrderId = parseInt(req.params.id, 10);
      const status = req.body.jobOrderStatus || req.body.status;
      const jobOrder = await this.jobOrderService.updateJobOrderStatus(jobOrderId, status);
      broadcastJobOrderEvent('joborder:updated', jobOrder);
      recordAudit({
        req,
        action: 'joborder.status',
        tableName: 'joborder',
        recordID: jobOrderId,
        description: `Updated Case #${jobOrderId} status to ${status}`,
        changes: { jobOrderStatus: status },
      });
      return sendSuccess(res, jobOrder, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get job order by ID endpoint handler
   * GET /api/joborders/:id
   */
  async getJobOrderById(req, res) {
    try {
      const jobOrderId = parseInt(req.params.id, 10);

      const jobOrder = await this.jobOrderService.getJobOrderById(jobOrderId);
      if (
        isClientRole(req.user) &&
        Number(jobOrder.clientID) !== Number(req.user?.clientID)
      ) {
        throw new NotFoundError('Job order');
      }

      return sendSuccess(res, jobOrder, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Update job order endpoint handler
   * PUT /api/joborders/:id
   */
  async updateJobOrder(req, res) {
    try {
      const jobOrderId = parseInt(req.params.id, 10);
      const updateData = req.body;
      
      const jobOrder = await this.jobOrderService.updateJobOrder(jobOrderId, updateData);
      broadcastJobOrderEvent('joborder:updated', jobOrder);
      recordAudit({
        req,
        action: 'joborder.update',
        tableName: 'joborder',
        recordID: jobOrderId,
        description: `Updated Case #${jobOrderId}`,
        changes: updateData,
      });

      return sendSuccess(res, jobOrder, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Delete job order endpoint handler
   * DELETE /api/joborders/:id
   */
  async deleteJobOrder(req, res) {
    try {
      const jobOrderId = parseInt(req.params.id, 10);
      
      await this.jobOrderService.deleteJobOrder(jobOrderId);
      recordAudit({
        req,
        action: 'joborder.delete',
        tableName: 'joborder',
        recordID: jobOrderId,
        description: `Deleted Case #${jobOrderId}`,
      });
      
      return sendSuccess(res, { message: 'Job order deleted successfully' }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = JobOrderController;
