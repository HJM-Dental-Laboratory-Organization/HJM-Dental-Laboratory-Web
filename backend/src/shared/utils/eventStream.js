/**
 * Lightweight in-memory Server-Sent Events (SSE) broadcaster
 * for real-time cross-side updates between Admin/Lab and Client Portal.
 */

const { isLabReadRole, isClientRole } = require('../constants/roles');

const clients = new Set();

function removeClient(entry) {
  if (entry.heartbeat) {
    clearInterval(entry.heartbeat);
    entry.heartbeat = null;
  }
  clients.delete(entry);
}

function addSseClient(res, user) {
  const entry = {
    res,
    userID: user?.userID || null,
    role: String(user?.role || '').toLowerCase(),
    clientID: user?.clientID ? Number(user.clientID) : null,
    heartbeat: null,
  };
  clients.add(entry);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      removeClient(entry);
    }
  }, 25000);
  heartbeat.unref?.();
  entry.heartbeat = heartbeat;

  res.on('close', () => removeClient(entry));
  res.on('error', () => removeClient(entry));
}

function writeEvent(entry, eventName, payload) {
  try {
    entry.res.write(`event: ${eventName}\n`);
    entry.res.write(`data: ${JSON.stringify(payload)}\n\n`);
    entry.res.flush?.();
  } catch {
    removeClient(entry);
  }
}

/**
 * Broadcasts an event to Lab staff and (when clientID is present) the owning client.
 */
function broadcastEvent(eventName, payload) {
  if (!payload) return;
  const targetClientId = payload.clientID ? Number(payload.clientID) : null;
  const enriched = {
    ...payload,
    timestamp: payload.timestamp || new Date().toISOString(),
  };

  for (const entry of clients) {
    const isLab = isLabReadRole(entry);
    const isOwningClient =
      isClientRole(entry) &&
      targetClientId &&
      entry.clientID === targetClientId;

    if (isLab || isOwningClient) {
      writeEvent(entry, eventName, enriched);
    }
  }
}

/**
 * Broadcasts job order lifecycle events to Lab staff and the owning client.
 */
function broadcastJobOrderEvent(eventName, jobOrder) {
  if (!jobOrder) return;
  const targetClientId = jobOrder.clientID ? Number(jobOrder.clientID) : null;
  broadcastEvent(eventName, {
    jobOrderID: jobOrder.jobOrderID,
    clientID: targetClientId,
    jobOrderStatus: jobOrder.jobOrderStatus,
    patientName: jobOrder.patientName || null,
  });
}

function getSseClientCount() {
  return clients.size;
}

function closeAllSseClients() {
  for (const entry of clients) {
    if (entry.heartbeat) {
      clearInterval(entry.heartbeat);
      entry.heartbeat = null;
    }
    try {
      entry.res.end();
    } catch {
      // ignore closed socket
    }
  }
  clients.clear();
}

module.exports = {
  addSseClient,
  broadcastEvent,
  broadcastJobOrderEvent,
  getSseClientCount,
  closeAllSseClients,
};
