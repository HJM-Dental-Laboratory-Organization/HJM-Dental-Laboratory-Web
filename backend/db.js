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

module.exports = {
  getClients() { return read().clients; },
  addClient(client) {
    const data = read();
    const id = (data.clients.length ? data.clients[data.clients.length - 1].id : 0) + 1;
    const newClient = { id, created_at: new Date().toISOString(), ...client };
    data.clients.push(newClient);
    write(data);
    return newClient;
  },
  getClinics() { return read().clinics; },
  getJobOrders() { return read().joborders; },
  ensure(data) { write(data); }
};
