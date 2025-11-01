const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./db_mysql');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize MySQL database and tables
db.initDatabase().catch(err => {
  console.error('Failed to initialize database:', err);
  process.exit(1);
});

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
  const { name, email } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  try {
    const client = await db.addClient({ name, email: email || null });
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

app.get('/api/joborders', async (req, res) => {
  try {
    const rows = await db.getJobOrders();
    res.json({ value: rows, Count: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`HJM API listening on http://localhost:${port}`));
