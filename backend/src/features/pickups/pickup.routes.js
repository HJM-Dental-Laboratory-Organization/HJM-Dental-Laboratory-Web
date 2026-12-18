const express = require('express');
const { getPool } = require('../../shared/database/connection');
const {
  authenticateToken,
  requireCaseWrite,
  requireRole,
} = require('../../shared/middleware/auth.middleware');
const {
  CASE_WRITE_ROLES,
  CLIENT_ROLES,
  isClientRole,
} = require('../../shared/constants/roles');
const { sendSuccess, sendError } = require('../../shared/utils/response');
const { broadcastEvent } = require('../../shared/utils/eventStream');
const {
  sendPickupDispatchedEmail,
  resolveClientEmail,
} = require('../../shared/utils/mailer');
const logger = require('../../shared/utils/logger');

const router = express.Router();

const DEFAULT_SLOT = 'Morning (9:00 AM - 12:00 PM)';
const ALLOWED_STATUSES = new Set([
  'requested',
  'rider_assigned',
  'in_transit',
  'received_at_lab',
  'cancelled',
]);

const OPTIONAL_TEXT_FIELDS = [
  'riderName',
  'riderPhone',
  'receivedBy',
  'instructions',
  'timeSlot',
];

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

const formatRow = (row) => ({ ...row, items: parseItems(row.items) });

async function GetPickups(req, res) {
  try {
    const pool = getPool();
    const isClient = isClientRole(req.user) && req.user?.clientID;
    const sql = isClient
      ? 'SELECT * FROM pickup_requests WHERE clientID = ? AND archivedAt IS NULL ORDER BY pickupID DESC'
      : 'SELECT * FROM pickup_requests WHERE archivedAt IS NULL ORDER BY pickupID DESC';
    const params = isClient ? [req.user.clientID] : [];
    const [rows] = await pool.query(sql, params);
    return sendSuccess(res, rows.map(formatRow), 200);
  } catch (err) {
    logger.error(`[GetPickups] {Query pickup_requests}: ${err.message}`);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to load pickups', 500);
  }
}

async function PostPickup(req, res) {
  try {
    const pool = getPool();
    const isClient = isClientRole(req.user) && req.user?.clientID;
    const clientID = isClient
      ? Number(req.user.clientID)
      : Number(req.body.clientID || 1);

    const clinicName = String(req.body.clinicName || '').trim();
    const address = String(req.body.address || '').trim();
    const pickupDate =
      req.body.pickupDate || new Date().toISOString().split('T')[0];
    const timeSlot = String(req.body.timeSlot || DEFAULT_SLOT).trim();

    if (!clinicName || !address) {
      return sendError(
        res,
        'VALIDATION_ERROR',
        'Clinic name and pickup address are required',
        400
      );
    }

    const jobOrderID = req.body.jobOrderID ? Number(req.body.jobOrderID) : null;
    if (jobOrderID && isClient) {
      const [[ownedCase]] = await pool.query(
        'SELECT clientID FROM joborder WHERE jobOrderID = ? LIMIT 1',
        [jobOrderID]
      );
      if (!ownedCase || Number(ownedCase.clientID) !== Number(req.user.clientID)) {
        return sendError(
          res,
          'AUTHORIZATION_ERROR',
          'Job order does not belong to your clinic',
          403
        );
      }
    }
    const contactPhone = req.body.contactPhone
      ? String(req.body.contactPhone).trim()
      : null;
    const boxCount = Math.min(50, Math.max(1, Number(req.body.boxCount) || 1));
    const items = JSON.stringify(parseItems(req.body.items));
    const instructions = req.body.instructions
      ? String(req.body.instructions).trim()
      : null;

    const [result] = await pool.query(
      `INSERT INTO pickup_requests
        (clientID, jobOrderID, clinicName, address, contactPhone,
         pickupDate, timeSlot, boxCount, items, instructions, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested')`,
      [
        clientID,
        jobOrderID,
        clinicName,
        address,
        contactPhone,
        pickupDate,
        timeSlot,
        boxCount,
        items,
        instructions,
      ]
    );

    const [[created]] = await pool.query(
      'SELECT * FROM pickup_requests WHERE pickupID = ?',
      [result.insertId]
    );

    const formatted = formatRow(created);
    broadcastEvent('pickup:created', formatted);
    return sendSuccess(res, formatted, 201);
  } catch (err) {
    logger.error(`[PostPickup] {Insert pickup_requests}: ${err.message}`);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to create pickup', 500);
  }
}

async function PatchPickup(req, res) {
  try {
    const pool = getPool();
    const id = Number(req.params.id);
    if (!id) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid pickup ID', 400);
    }

    const fields = [];
    const values = [];

    if (req.body.status !== undefined) {
      if (!ALLOWED_STATUSES.has(req.body.status)) {
        return sendError(res, 'VALIDATION_ERROR', 'Invalid status', 400);
      }
      fields.push('status = ?');
      values.push(req.body.status);
    }

    for (const key of OPTIONAL_TEXT_FIELDS) {
      if (req.body[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(req.body[key] ? String(req.body[key]).trim() : null);
      }
    }

    if (fields.length === 0) {
      return sendError(res, 'VALIDATION_ERROR', 'No fields to update', 400);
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
    if (!updated) {
      return sendError(res, 'NOT_FOUND', 'Pickup request not found', 404);
    }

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
        .catch((err) =>
          logger.warn(`[PatchPickup] {Send pickup email}: ${err.message}`)
        );
    }

    return sendSuccess(res, formatted, 200);
  } catch (err) {
    logger.error(`[PatchPickup] {Update pickup_requests}: ${err.message}`);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to update pickup', 500);
  }
}

async function DeletePickup(req, res) {
  try {
    const pool = getPool();
    const id = Number(req.params.id);
    if (!id) {
      return sendError(res, 'VALIDATION_ERROR', 'Invalid pickup ID', 400);
    }

    const [result] = await pool.query(
      'UPDATE pickup_requests SET archivedAt = NOW() WHERE pickupID = ? AND archivedAt IS NULL',
      [id]
    );
    if (result.affectedRows === 0) {
      return sendError(res, 'NOT_FOUND', 'Pickup request not found', 404);
    }

    broadcastEvent('pickup:deleted', { pickupID: id });
    return sendSuccess(res, { deleted: true, pickupID: id }, 200);
  } catch (err) {
    logger.error(`[DeletePickup] {Delete pickup_requests}: ${err.message}`);
    return sendError(res, 'INTERNAL_ERROR', 'Failed to delete pickup', 500);
  }
}

router.get('/', authenticateToken, GetPickups);
router.post(
  '/',
  authenticateToken,
  requireRole([...CASE_WRITE_ROLES, ...CLIENT_ROLES]),
  PostPickup
);
router.patch('/:id', authenticateToken, requireCaseWrite, PatchPickup);
router.delete('/:id', authenticateToken, requireCaseWrite, DeletePickup);

module.exports = router;
