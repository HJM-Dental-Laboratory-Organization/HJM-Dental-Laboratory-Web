const express = require('express');
const { getPool, getPoolStats } = require('../../shared/database/connection');
const {
  authenticateToken,
  requireSysAdmin,
} = require('../../shared/middleware/auth.middleware');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const { getSseClientCount } = require('../../shared/utils/eventStream');
const logger = require('../../shared/utils/logger');

const router = express.Router();

/**
 * GET /api/system/audit
 * Read-only audit trail for System Administrator.
 */
async function GetSystemAudit(req, res) {
  try {
    const pool = getPool();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 100, 1), 300);
    const action = String(req.query.action || '').trim();
    const tableName = String(req.query.tableName || '').trim();

    const where = [];
    const params = [];
    if (action) {
      where.push('a.action LIKE ?');
      params.push(`%${action}%`);
    }
    if (tableName) {
      where.push('a.tableName = ?');
      params.push(tableName);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
    params.push(limit);

    const [rows] = await pool.query(
      `SELECT a.logID, a.userID, a.action, a.tableName, a.recordID,
              a.description, a.changes, a.ipAddress, a.createdAt,
              u.username, u.fullName, u.role AS actorRole, u.email AS actorEmail
       FROM activity_log a
       LEFT JOIN user u ON u.userID = a.userID
       ${whereSql}
       ORDER BY a.createdAt DESC, a.logID DESC
       LIMIT ?`,
      params,
    );

    return sendSuccess(res, rows, 200);
  } catch (error) {
    logger.error(`[GetSystemAudit] {Query activity_log}: ${error.message}`);
    return sendError(res, error, req);
  }
}

/**
 * GET /api/system/health
 * Detailed system diagnostics for System Administrator.
 */
async function GetSystemHealth(req, res) {
  const start = Date.now();
  let dbOk = false;
  let dbError = null;
  try {
    const pool = getPool();
    await pool.query('SELECT 1');
    dbOk = true;
  } catch (err) {
    dbError = err.message;
    logger.warn(`[GetSystemHealth] {Ping database}: ${err.message}`);
  }

  return sendSuccess(
    res,
    {
      status: dbOk ? 'healthy' : 'degraded',
      uptimeSeconds: Math.round(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
      database: {
        connected: dbOk,
        latencyMs: Date.now() - start,
        error: dbError,
        pool: getPoolStats(),
      },
      sseClients: getSseClientCount(),
      memoryMb: Math.round(process.memoryUsage().rss / 1024 / 1024),
      timestamp: new Date().toISOString(),
    },
    dbOk ? 200 : 503,
  );
}

router.get('/audit', authenticateToken, requireSysAdmin, GetSystemAudit);
router.get('/health', authenticateToken, requireSysAdmin, GetSystemHealth);

module.exports = router;
