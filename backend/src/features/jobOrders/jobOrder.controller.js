const JobOrderService = require('./jobOrder.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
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
      const jobOrderData = req.body;
      
      const jobOrder = await this.jobOrderService.createJobOrder(jobOrderData);
      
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
      const filters = req.query;
      
      const jobOrders = await this.jobOrderService.getJobOrders(filters);
      
      return sendSuccess(res, jobOrders, 200);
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
