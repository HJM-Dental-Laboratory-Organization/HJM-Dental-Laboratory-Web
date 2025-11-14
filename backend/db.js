const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const RESET_TOKEN_SECRET = process.env.RESET_TOKEN_SECRET || null;

function hashTokenValue(token) {
  const t = (token || '').toString();
  if (!t) return '';
  if (RESET_TOKEN_SECRET) {
    return crypto.createHmac('sha256', RESET_TOKEN_SECRET).update(t).digest('hex');
  }
  return crypto.createHash('sha256').update(t).digest('hex');
}

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const filePath = path.join(dataDir, 'db.json');

function read() {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { users: [], invitations: [], clients: [], clinics: [], joborders: [], payments: [] };
  }
}

function write(data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function getNextId(arr, idField = 'id') {
  if (!arr || arr.length === 0) return 1;
  return Math.max(...arr.map(item => item[idField] || 0)) + 1;
}

module.exports = {
  // User helpers
  getUsers() {
    return read().users || [];
  },
  addUser(user) {
    const data = read();
    data.users = data.users || [];
    data.users.push(user);
    write(data);
    return user;
  },
  findUserByEmail(email) {
    const data = read();
    return (data.users || []).find(u => u.email === email);
  },
  updateUserPassword(email, hashedPassword) {
    const data = read();
    data.users = data.users || [];
    const idx = data.users.findIndex(u => u.email === email);
    if (idx === -1) return null;
    data.users[idx].password = hashedPassword;
    write(data);
    return data.users[idx];
  },

  // Invitation helpers
  getInvitations() {
    return read().invitations || [];
  },
  addInvitation(inv) {
    const data = read();
    data.invitations = data.invitations || [];
    data.invitations.push(inv);
    write(data);
    return inv;
  },
  updateInvitation(code, patch) {
    const data = read();
    data.invitations = data.invitations || [];
    const idx = data.invitations.findIndex(i => i.code === code);
    if (idx === -1) return null;
    data.invitations[idx] = { ...data.invitations[idx], ...patch };
    write(data);
    return data.invitations[idx];
  },

  // Password reset helpers
  getPasswordResets() {
    return read().passwordResets || [];
  },
  // Store only a hash of the token to prevent token leakage if DB is compromised.
  // The public API accepts the raw token and hashes it internally.
  addPasswordReset(reset) {
    const data = read();
    data.passwordResets = data.passwordResets || [];

    // Expect reset to include: token (raw), email, expiresAt
    const token = reset.token || '';
    const tokenHash = hashTokenValue(token);

    // Enforce a single outstanding reset token per email: remove any existing entries for the same email
    data.passwordResets = (data.passwordResets || []).filter(r => (r.email || '').toLowerCase() !== (reset.email || '').toLowerCase());

    const entry = { tokenHash, email: reset.email, expiresAt: reset.expiresAt, createdAt: reset.createdAt || Date.now() };
    data.passwordResets.push(entry);
    write(data);
    return entry;
  },
  // find by raw token (hashes before comparing)
  findPasswordReset(token) {
    const data = read();
    const tokenHash = hashTokenValue(token);
    // Support legacy records that may have stored the raw `token` property
    return (data.passwordResets || []).find(r => {
      if (r.tokenHash && r.tokenHash === tokenHash) return true;
      if (r.token && r.token === token) return true; // legacy
      return false;
    });
  },
  // remove by raw token (hashes before comparing)
  removePasswordReset(token) {
    const data = read();
    data.passwordResets = data.passwordResets || [];
    const tokenHash = hashTokenValue(token);
    data.passwordResets = data.passwordResets.filter(r => {
      if (r.tokenHash && r.tokenHash === tokenHash) return false;
      if (r.token && r.token === token) return false; // legacy
      return true;
    });
    write(data);
  },

  getClients() {
    return read().clients;
  },
  addClient(client) {
    const data = read();
    const clientID = getNextId(data.clients, 'clientID');
    const newClient = { clientID, created_at: new Date().toISOString(), ...client };
    data.clients.push(newClient);
    write(data);
    return newClient;
  },
  getClinics() {
    return read().clinics;
  },
  addClinic(clinic) {
    const data = read();
    const clinicID = getNextId(data.clinics, 'clinicID');
    const newClinic = { clinicID, clinicName: clinic.name, clinicAddress: clinic.address };
    data.clinics.push(newClinic);
    write(data);
    return newClinic;
  },
  updateClinic(id, clinic) {
    const data = read();
    const index = data.clinics.findIndex(c => c.clinicID === parseInt(id));
    if (index !== -1) {
      data.clinics[index] = { ...data.clinics[index], clinicName: clinic.name, clinicAddress: clinic.address };
      write(data);
      return data.clinics[index];
    }
    return null;
  },
  getJobOrders() {
    return read().joborders;
  },
  addJobOrder(order) {
    const data = read();
    const jobOrderID = getNextId(data.joborders, 'jobOrderID');
    const newOrder = { jobOrderID, ...order };
    data.joborders.push(newOrder);
    write(data);
    return newOrder;
  },
  getRecentJobOrders(limit = 5) {
    const data = read();
    return data.joborders.slice(-limit).reverse();
  },
  getDashboardStats() {
    const data = read();
    return {
      totalClients: data.clients.length,
      totalClinics: data.clinics.length,
      activeOrders: data.joborders.filter(j => ['new', 'in-progress'].includes(j.jobOrderStatus)).length
    };
  },
  ensure(data) { write(data); }
};
