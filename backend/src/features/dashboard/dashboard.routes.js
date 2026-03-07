const express = require('express');
const DashboardController = require('./dashboard.controller');
const { authenticateToken } = require('../../shared/middleware/auth.middleware');

const router = express.Router();
const dashboardController = new DashboardController();

/**
 * GET /api/dashboard
 * Get dashboard statistics with optional date range filtering
 * Requires authentication
 * Query parameters:
 *   - startDate: Optional start date (ISO format)
 *   - endDate: Optional end date (ISO format)
 * Validates: Requirements 7.1-7.4
 */
router.get(
  '/',
  authenticateToken,
  (req, res) => dashboardController.getDashboard(req, res)
);

module.exports = router;
