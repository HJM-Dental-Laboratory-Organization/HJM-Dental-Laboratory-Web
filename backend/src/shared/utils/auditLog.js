const { getPool } = require('../database/connection');
const logger = require('./logger');

/**
 * Append an immutable audit record to activity_log.
 * Never throws so primary operations are not blocked by logging hiccups.
 */
async function recordAudit({
  req = null,
  userID = null,
  action,
  tableName = null,
  recordID = null,
  description = null,
  changes = null,
}) {
  if (!action) return;
  try {
    const pool = getPool();
    const actorId = userID ?? req?.user?.userID ?? null;
    const ip =
      req?.ip ||
      req?.headers?.['x-forwarded-for'] ||
      req?.socket?.remoteAddress ||
      null;

    await pool.query(
      `INSERT INTO activity_log
        (userID, action, tableName, recordID, description, changes, ipAddress)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        actorId ? Number(actorId) : null,
        String(action).slice(0, 100),
        tableName ? String(tableName).slice(0, 50) : null,
        recordID ? Number(recordID) : null,
        description ? String(description) : null,
        changes ? JSON.stringify(changes) : null,
        ip ? String(ip).slice(0, 45) : null,
      ],
    );
  } catch (err) {
    logger.warn(`[recordAudit] {Insert activity_log}: ${err.message}`);
  }
}

module.exports = { recordAudit };
