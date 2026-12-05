const express = require('express');
const DashboardController = require('./dashboard.controller');
const {
  authenticateToken,
  requireLabRead,
} = require('../../shared/middleware/auth.middleware');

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
  requireLabRead,
  (req, res) => dashboardController.getDashboard(req, res)
);

/**
 * GET /api/dashboard/stats
 * Alias for GET /api/dashboard
 */
router.get(
  '/stats',
  authenticateToken,
  requireLabRead,
  (req, res) => dashboardController.getDashboard(req, res)
);

/**
 * GET /api/dashboard/job-orders-by-status
 * Get job order count grouped by status
 */
router.get(
  '/job-orders-by-status',
  authenticateToken,
  requireLabRead,
  (req, res) => dashboardController.getJobOrdersByStatus(req, res)
);

/**
 * GET /api/dashboard/completion-rate
 * Get job order completion rate
 */
router.get(
  '/completion-rate',
  authenticateToken,
  requireLabRead,
  (req, res) => dashboardController.getCompletionRate(req, res)
);

/**
 * GET /api/dashboard/recent-job-orders
 * Get recent job orders
 */
router.get(
  '/recent-job-orders',
  authenticateToken,
  requireLabRead,
  (req, res) => dashboardController.getRecentJobOrders(req, res)
);

/**
 * GET /api/dashboard/recent-activities
 * Get recent activity logs
 */
router.get(
  '/recent-activities',
  authenticateToken,
  requireLabRead,
  (req, res) => dashboardController.getRecentActivities(req, res)
);

router.get(
  '/status-overview',
  authenticateToken,
  requireLabRead,
  (req, res) => dashboardController.getStatusOverview(req, res)
);

router.get(
  '/current-updates',
  authenticateToken,
  requireLabRead,
  (req, res) => dashboardController.getCurrentUpdates(req, res)
);

router.get(
  '/daily-cases',
  authenticateToken,
  requireLabRead,
  (req, res) => dashboardController.getDailyCases(req, res)
);

module.exports = router;
