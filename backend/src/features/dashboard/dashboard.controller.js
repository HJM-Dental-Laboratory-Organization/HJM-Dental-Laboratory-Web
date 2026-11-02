const DashboardService = require('./dashboard.service');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const logger = require('../../shared/utils/logger');

/**
 * Dashboard controller for handling dashboard endpoints
 * Validates: Requirements 7.1-7.4
 */
class DashboardController {
  constructor() {
    this.dashboardService = new DashboardService();
  }

  /**
   * Get dashboard statistics endpoint handler
   * GET /api/dashboard
   * Supports date range query parameters (startDate, endDate)
   */
  async getDashboard(req, res) {
    try {
      const { startDate, endDate } = req.query;

      // Parse dates if provided
      let parsedStartDate = null;
      let parsedEndDate = null;

      if (startDate) {
        parsedStartDate = new Date(startDate);
        if (isNaN(parsedStartDate.getTime())) {
          return sendError(res, new Error('Invalid startDate format'), req);
        }
      }

      if (endDate) {
        parsedEndDate = new Date(endDate);
        if (isNaN(parsedEndDate.getTime())) {
          return sendError(res, new Error('Invalid endDate format'), req);
        }
      }

      const stats = await this.dashboardService.getDashboardStats({
        startDate: parsedStartDate,
        endDate: parsedEndDate
      });

      return sendSuccess(res, stats, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get job orders by status breakdown
   * GET /api/dashboard/job-orders-by-status
   */
  async getJobOrdersByStatus(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const data = await this.dashboardService.getJobOrdersByStatus({
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null
      });
      return sendSuccess(res, data, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get completion rate
   * GET /api/dashboard/completion-rate
   */
  async getCompletionRate(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const completionRate = await this.dashboardService.getCompletionRate({
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null
      });
      return sendSuccess(res, { completionRate }, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get recent job orders
   * GET /api/dashboard/recent-job-orders
   */
  async getRecentJobOrders(req, res) {
    try {
      const limit = parseInt(req.query.limit, 10) || 5;
      const jobOrders = await this.dashboardService.getRecentJobOrders(limit);
      return sendSuccess(res, jobOrders, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  /**
   * Get recent activities
   * GET /api/dashboard/recent-activities
   */
  async getRecentActivities(req, res) {
    try {
      const limit = parseInt(req.query.limit, 10) || 10;
      const activities = await this.dashboardService.getRecentActivities(limit);
      return sendSuccess(res, activities, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  async getStatusOverview(req, res) {
    try {
      const data = await this.dashboardService.getStatusOverview();
      return sendSuccess(res, data, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  async getCurrentUpdates(req, res) {
    try {
      const limit = parseInt(req.query.limit, 10) || 10;
      const updates = await this.dashboardService.getCurrentUpdates(limit);
      return sendSuccess(res, updates, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }

  async getDailyCases(req, res) {
    try {
      const days = parseInt(req.query.days, 10) || 10;
      const daily = await this.dashboardService.getDailyCases(days);
      return sendSuccess(res, daily, 200);
    } catch (error) {
      return sendError(res, error, req);
    }
  }
}

module.exports = DashboardController;
