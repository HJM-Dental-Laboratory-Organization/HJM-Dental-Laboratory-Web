const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Serve client static files (if present)
app.use('/', express.static(path.join(__dirname, '..', 'client')));

// Simple API: clients, clinics, joborders
app.get('/api/clients', (req, res) => {
  try {
    const rows = db.getClients();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/clients', (req, res) => {
  const { name, email } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const client = db.addClient({ name, email: email || null });
    res.status(201).json(client);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/clinics', (req, res) => {
  try {
    const rows = db.getClinics();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/joborders', (req, res) => {
  try {
    const rows = db.getJobOrders();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`HJM API listening on http://localhost:${port}`));
