const JobOrderService = require('./jobOrder.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const { broadcastJobOrderEvent } = require('../../shared/utils/eventStream');
const logger = require('../../shared/utils/logger');

const isClientRole = (user) => ['client', 'dentist'].includes(String(user?.role || '').toLowerCase());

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
      const jobOrders = await this.jobOrderService.getJobOrders({ status });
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
      
      return sendSuccess(res, { message: 'Job order deleted successfully' }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = JobOrderController;
