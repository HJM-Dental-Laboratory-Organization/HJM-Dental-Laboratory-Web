const express = require('express');
const { getPool } = require('../../shared/database/connection');
const { authenticateToken } = require('../../shared/middleware/auth.middleware');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const { broadcastEvent } = require('../../shared/utils/eventStream');
const {
  sendPickupDispatchedEmail,
  resolveClientEmail,
} = require('../../shared/utils/mailer');
const logger = require('../../shared/utils/logger');

const router = express.Router();

const ALLOWED_STATUSES = new Set([
  'requested',
  'rider_assigned',
  'in_transit',
  'received_at_lab',
  'cancelled',
]);

const parseItems = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return String(raw)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
};

const formatRow = (row) => ({
  ...row,
  items: parseItems(row.items),
});

router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();
    const isClient = req.user?.role === 'client' && req.user?.clientID;
    const sql = isClient
      ? 'SELECT * FROM pickup_requests WHERE clientID = ? ORDER BY pickupID DESC'
      : 'SELECT * FROM pickup_requests ORDER BY pickupID DESC';
    const params = isClient ? [req.user.clientID] : [];
    const [rows] = await pool.query(sql, params);
    return sendSuccess(res, rows.map(formatRow), 200);
  } catch (err) {
    logger.error('Failed to fetch pickup requests', { error: err.message });
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load pickup requests', 500);
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();
    const clientID =
      req.user?.role === 'client' && req.user?.clientID
        ? Number(req.user.clientID)
        : Number(req.body.clientID || 1);

    const clinicName = String(req.body.clinicName || '').trim();
    const address = String(req.body.address || '').trim();
    const pickupDate = req.body.pickupDate || new Date().toISOString().split('T')[0];
    const timeSlot = String(req.body.timeSlot || 'Morning (9:00 AM - 12:00 PM)').trim();

    if (!clinicName || !address) {
      return sendError(
        res,
        'VALIDATION_ERROR',
        'Clinic name and pickup address are required',
        400
      );
    }

    const jobOrderID = req.body.jobOrderID ? Number(req.body.jobOrderID) : null;
    const contactPhone = req.body.contactPhone ? String(req.body.contactPhone).trim() : null;
    const boxCount = Math.max(1, Number(req.body.boxCount) || 1);
    const items = JSON.stringify(parseItems(req.body.items));
    const instructions = req.body.instructions ? String(req.body.instructions).trim() : null;

    const [result] = await pool.query(
      `INSERT INTO pickup_requests
        (clientID, jobOrderID, clinicName, address, contactPhone, pickupDate, timeSlot, boxCount, items, instructions, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested')`,
      [clientID, jobOrderID, clinicName, address, contactPhone, pickupDate, timeSlot, boxCount, items, instructions]
    );

    const [[created]] = await pool.query(
      'SELECT * FROM pickup_requests WHERE pickupID = ?',
      [result.insertId]
    );

    const formatted = formatRow(created);
    broadcastEvent('pickup:created', formatted);
    return sendSuccess(res, formatted, 201);
  } catch (err) {
    logger.error('Failed to create pickup request', { error: err.message });
    return sendError(res, 'INTERNAL_ERROR', 'Failed to create pickup request', 500);
  }
});

router.patch('/:id', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();
    const id = Number(req.params.id);
    if (!id) return sendError(res, 'VALIDATION_ERROR', 'Invalid pickup ID', 400);

    const fields = [];
    const values = [];

    if (req.body.status !== undefined) {
      if (!ALLOWED_STATUSES.has(req.body.status)) {
        return sendError(res, 'VALIDATION_ERROR', 'Invalid pickup status', 400);
      }
      fields.push('status = ?');
      values.push(req.body.status);
    }

    const optionalText = ['riderName', 'riderPhone', 'receivedBy', 'instructions', 'timeSlot'];
    for (const key of optionalText) {
      if (req.body[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(req.body[key] ? String(req.body[key]).trim() : null);
      }
    }

    if (fields.length === 0) {
      return sendError(res, 'VALIDATION_ERROR', 'No fields provided to update', 400);
    }

    values.push(id);
    await pool.query(
      `UPDATE pickup_requests SET ${fields.join(', ')} WHERE pickupID = ?`,
      values
    );

    const [[updated]] = await pool.query(
      'SELECT * FROM pickup_requests WHERE pickupID = ?',
      [id]
    );
    if (!updated) return sendError(res, 'NOT_FOUND', 'Pickup request not found', 404);

    const formatted = formatRow(updated);
    broadcastEvent('pickup:updated', formatted);

    if (req.body.status === 'rider_assigned') {
      resolveClientEmail(pool, updated.clientID)
        .then((to) =>
          sendPickupDispatchedEmail({
            to,
            pickupID: updated.pickupID,
            clinicName: updated.clinicName,
            riderName: updated.riderName,
            riderPhone: updated.riderPhone,
            pickupDate: updated.pickupDate,
            timeSlot: updated.timeSlot,
          })
        )
        .catch(() => {});
    }

    return sendSuccess(res, formatted, 200);
  } catch (err) {
    logger.error('Failed to update pickup request', { error: err.message });
    return sendError(res, 'INTERNAL_ERROR', 'Failed to update pickup request', 500);
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const pool = getPool();
    const id = Number(req.params.id);
    if (!id) return sendError(res, 'VALIDATION_ERROR', 'Invalid pickup ID', 400);

    const [result] = await pool.query(
      'DELETE FROM pickup_requests WHERE pickupID = ?',
      [id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 'NOT_FOUND', 'Pickup request not found', 404);
    }
    broadcastEvent('pickup:deleted', { pickupID: id });
    return sendSuccess(res, { deleted: true, pickupID: id }, 200);
  } catch (err) {
    logger.error('Failed to delete pickup request', { error: err.message });
    return sendError(res, 'INTERNAL_ERROR', 'Failed to delete pickup request', 500);
  }
});

module.exports = router;
