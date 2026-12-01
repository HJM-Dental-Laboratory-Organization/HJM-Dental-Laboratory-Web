/**
 * Lightweight in-memory Server-Sent Events (SSE) broadcaster
 * for real-time cross-side updates between Admin/Lab and Client Portal.
 */

const clients = new Set();

function addSseClient(res, user) {
  const entry = {
    res,
    userID: user?.userID || null,
    role: String(user?.role || '').toLowerCase(),
    clientID: user?.clientID ? Number(user.clientID) : null,
  };
  clients.add(entry);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      clients.delete(entry);
    }
  }, 25000);

  res.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(entry);
  });
}

function writeEvent(entry, eventName, payload) {
  try {
    entry.res.write(`event: ${eventName}\n`);
    entry.res.write(`data: ${JSON.stringify(payload)}\n\n`);
  } catch {
    clients.delete(entry);
  }
}

/**
 * Broadcasts job order lifecycle events to Lab staff and the owning client.
 */
function broadcastJobOrderEvent(eventName, jobOrder) {
  if (!jobOrder) return;
  const targetClientId = jobOrder.clientID ? Number(jobOrder.clientID) : null;
  const payload = {
    jobOrderID: jobOrder.jobOrderID,
    clientID: targetClientId,
    jobOrderStatus: jobOrder.jobOrderStatus,
    patientName: jobOrder.patientName || null,
    timestamp: new Date().toISOString(),
  };

  for (const entry of clients) {
    const isLabStaff = ['admin', 'manager', 'staff', 'technician'].includes(entry.role);
    const isOwningClient =
      ['client', 'dentist'].includes(entry.role) &&
      targetClientId &&
      entry.clientID === targetClientId;

    if (isLabStaff || isOwningClient) {
      writeEvent(entry, eventName, payload);
    }
  }
}

module.exports = {
  addSseClient,
  broadcastJobOrderEvent,
};
