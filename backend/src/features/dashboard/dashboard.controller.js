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
}

module.exports = DashboardController;
