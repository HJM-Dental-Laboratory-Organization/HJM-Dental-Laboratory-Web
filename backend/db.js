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

const collectionFiles = {
  users: path.join(dataDir, 'users.json'),
  invitations: path.join(dataDir, 'invitations.json'),
  clients: path.join(dataDir, 'clients.json'),
  clinics: path.join(dataDir, 'clinics.json'),
  joborders: path.join(dataDir, 'joborders.json'),
  payments: path.join(dataDir, 'payments.json'),
  passwordResets: path.join(dataDir, 'passwordResets.json')
};

function readCollection(name) {
  const p = collectionFiles[name];
  try {
    if (!fs.existsSync(p)) return [];
    const raw = fs.readFileSync(p, 'utf8');
    return JSON.parse(raw) || [];
  } catch (e) {
    return [];
  }
}

function writeCollection(name, arr) {
  const p = collectionFiles[name];
  fs.writeFileSync(p, JSON.stringify(arr || [], null, 2), 'utf8');
}

function getNextId(arr, idField = 'id') {
  if (!arr || arr.length === 0) return 1;
  return Math.max(...arr.map(item => item[idField] || 0)) + 1;
}

// Migration: if legacy db.json exists, split it into per-collection files
const legacyFile = path.join(dataDir, 'db.json');
if (fs.existsSync(legacyFile)) {
  try {
    const legacy = JSON.parse(fs.readFileSync(legacyFile, 'utf8') || '{}');
    // For each known collection, write to its file if not already present
    Object.keys(collectionFiles).forEach(col => {
      const target = collectionFiles[col];
      if (!fs.existsSync(target)) {
        const val = legacy[col] || [];
        fs.writeFileSync(target, JSON.stringify(val, null, 2), 'utf8');
      }
    });
    // Keep legacy file as backup (do not delete)
  } catch (e) {
    // ignore parse errors
  }
}

module.exports = {
  // User helpers
  getUsers() {
    return readCollection('users') || [];
  },
  addUser(user) {
    const users = readCollection('users') || [];
    users.push(user);
    writeCollection('users', users);
    return user;
  },
  findUserByEmail(email) {
    const users = readCollection('users') || [];
    return (users || []).find(u => u.email === email);
  },
  updateUserPassword(email, hashedPassword) {
    const users = readCollection('users') || [];
    const idx = users.findIndex(u => u.email === email);
    if (idx === -1) return null;
    users[idx].password = hashedPassword;
    writeCollection('users', users);
    return users[idx];
  },

  // Invitation helpers
  getInvitations() {
    return readCollection('invitations') || [];
  },
  addInvitation(inv) {
    const invitations = readCollection('invitations') || [];
    invitations.push(inv);
    writeCollection('invitations', invitations);
    return inv;
  },
  updateInvitation(code, patch) {
    const invitations = readCollection('invitations') || [];
    const idx = invitations.findIndex(i => i.code === code);
    if (idx === -1) return null;
    invitations[idx] = { ...invitations[idx], ...patch };
    writeCollection('invitations', invitations);
    return invitations[idx];
  },

  // Password reset helpers
  getPasswordResets() {
    return readCollection('passwordResets') || [];
  },
  // Store only a hash of the token to prevent token leakage if DB is compromised.
  // The public API accepts the raw token and hashes it internally.
  addPasswordReset(reset) {
    const resets = readCollection('passwordResets') || [];
    const token = reset.token || '';
    const tokenHash = hashTokenValue(token);
    const filtered = (resets || []).filter(r => (r.email || '').toLowerCase() !== (reset.email || '').toLowerCase());
    const entry = { tokenHash, email: reset.email, expiresAt: reset.expiresAt, createdAt: reset.createdAt || Date.now() };
    filtered.push(entry);
    writeCollection('passwordResets', filtered);
    return entry;
  },
  // find by raw token (hashes before comparing)
  findPasswordReset(token) {
    const resets = readCollection('passwordResets') || [];
    const tokenHash = hashTokenValue(token);
    return (resets || []).find(r => {
      if (r.tokenHash && r.tokenHash === tokenHash) return true;
      if (r.token && r.token === token) return true; // legacy
      return false;
    });
  },
  // remove by raw token (hashes before comparing)
  removePasswordReset(token) {
    const resets = readCollection('passwordResets') || [];
    const tokenHash = hashTokenValue(token);
    const filtered = (resets || []).filter(r => {
      if (r.tokenHash && r.tokenHash === tokenHash) return false;
      if (r.token && r.token === token) return false; // legacy
      return true;
    });
    writeCollection('passwordResets', filtered);
  },

  getClients() {
    return readCollection('clients');
  },
  addClient(client) {
    const clients = readCollection('clients') || [];
    const clientID = getNextId(clients, 'clientID');
    const newClient = { clientID, created_at: new Date().toISOString(), ...client };
    clients.push(newClient);
    writeCollection('clients', clients);
    return newClient;
  },
  getClinics() {
    return readCollection('clinics');
  },
  addClinic(clinic) {
    const clinics = readCollection('clinics') || [];
    const clinicID = getNextId(clinics, 'clinicID');
    const newClinic = { clinicID, clinicName: clinic.name, clinicAddress: clinic.address };
    clinics.push(newClinic);
    writeCollection('clinics', clinics);
    return newClinic;
  },
  updateClinic(id, clinic) {
    const clinics = readCollection('clinics') || [];
    const index = clinics.findIndex(c => c.clinicID === parseInt(id));
    if (index !== -1) {
      clinics[index] = { ...clinics[index], clinicName: clinic.name, clinicAddress: clinic.address };
      writeCollection('clinics', clinics);
      return clinics[index];
    }
    return null;
  },
  getJobOrders() {
    return readCollection('joborders');
  },
  addJobOrder(order) {
    const joborders = readCollection('joborders') || [];
    const jobOrderID = getNextId(joborders, 'jobOrderID');
    const newOrder = { jobOrderID, ...order };
    joborders.push(newOrder);
    writeCollection('joborders', joborders);
    return newOrder;
  },
  getRecentJobOrders(limit = 5) {
    const joborders = readCollection('joborders') || [];
    return joborders.slice(-limit).reverse();
  },
  getDashboardStats() {
    const clients = readCollection('clients') || [];
    const clinics = readCollection('clinics') || [];
    const joborders = readCollection('joborders') || [];
    return {
      totalClients: clients.length,
      totalClinics: clinics.length,
      activeOrders: joborders.filter(j => ['new', 'in-progress'].includes(j.jobOrderStatus)).length
    };
  },
  ensure(data) {
    // Writes provided collections to files where present
    if (data.users) writeCollection('users', data.users);
    if (data.invitations) writeCollection('invitations', data.invitations);
    if (data.clients) writeCollection('clients', data.clients);
    if (data.clinics) writeCollection('clinics', data.clinics);
    if (data.joborders) writeCollection('joborders', data.joborders);
    if (data.payments) writeCollection('payments', data.payments);
    if (data.passwordResets) writeCollection('passwordResets', data.passwordResets);
  }
};
