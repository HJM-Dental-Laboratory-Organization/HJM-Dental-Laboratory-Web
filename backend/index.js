const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize database file with sample data if it doesn't exist
const fs = require('fs');
const dbPath = path.join(__dirname, 'data', 'db.json');
if (!fs.existsSync(dbPath)) {
  const initialData = {
    clients: [
      { clientID: 1, clinicID: 1, clientName: 'Michael Johnson', contactInfo: '09171234567', created_at: new Date().toISOString() },
      { clientID: 2, clinicID: 1, clientName: 'Sarah Williams', contactInfo: '09181234567', created_at: new Date().toISOString() }
    ],
    clinics: [
      { clinicID: 1, clinicName: 'Downtown Dental Care', clinicAddress: '123 Main St' },
      { clinicID: 2, clinicName: 'Smile Studio', clinicAddress: '456 Oak Ave' }
    ],
    joborders: [
      { jobOrderID: 1, clientID: 1, clinicID: 1, caseID: 1, technicianID: 1, patientName: 'Michael Johnson', timeAdded: '08:30:00', dateAdded: '2025-11-01', jobOrderStatus: 'in-progress', jobOrderDescription: 'Retainer for patient', jobOrderQuantity: 1, dueDate: '2025-11-15', completionDate: null, note: 'Rush order', remarks: 'High priority', jobOrderPrice: 1500 }
    ]
  };
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf8');
}

// Serve client static files (if present)
app.use('/', express.static(path.join(__dirname, '..', 'frontend', 'dist')));

// Simple API: clients, clinics, joborders
app.get('/api/clients', async (req, res) => {
  try {
    const rows = await db.getClients();
    res.json({ value: rows, Count: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/api/clients', async (req, res) => {
  const { clinicID, clientName, contactInfo } = req.body;
  if (!clientName) return res.status(400).json({ error: 'clientName required' });
  try {
    const client = await db.addClient({ clinicID, clientName, contactInfo });
    res.status(201).json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/clinics', async (req, res) => {
  try {
    const rows = await db.getClinics();
    res.json({ value: rows, Count: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clinics', async (req, res) => {
  const { name, address } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const clinic = await db.addClinic({ name, address });
    res.status(201).json(clinic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/clinics/:id', async (req, res) => {
  const { name, address } = req.body;
  const { id } = req.params;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const clinic = await db.updateClinic(id, { name, address });
    res.json(clinic);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/joborders', async (req, res) => {
  try {
    const rows = await db.getJobOrders();
    res.json({ value: rows, Count: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.post('/api/joborders', async (req, res) => {
  const { clientID, caseID, technicianID, patientName, timeAdded, dateAdded, jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, completionDate, note, remarks } = req.body;
  if (!clientID) {
    return res.status(400).json({ error: 'Missing required fields: clientID' });
  }
  try {
    const jobOrder = await db.addJobOrder({ clientID, caseID, technicianID, patientName, timeAdded, dateAdded, jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, completionDate, note, remarks });
    res.status(201).json(jobOrder);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/joborders/recent', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const rows = await db.getRecentJobOrders(limit);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/stats/dashboard', async (req, res) => {
  try {
    const stats = await db.getDashboardStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`HJM API listening on http://localhost:${port}`));
