const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const filePath = path.join(dataDir, 'db.json');

function read() {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { clients: [], clinics: [], joborders: [], payments: [] };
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
