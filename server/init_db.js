const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const filePath = path.join(dataDir, 'db.json');

const initialData = {
  clients: [
    { id: 1, name: 'Acme Dental', email: 'contact@acmedental.example', created_at: new Date().toISOString() },
    { id: 2, name: 'Bright Smiles', email: 'info@brightsmiles.example', created_at: new Date().toISOString() }
  ],
  clinics: [
    { id: 1, name: 'Downtown Clinic', address: '123 Main St', phone: '555-0100' },
    { id: 2, name: 'Westside Clinic', address: '456 West Ave', phone: '555-0200' }
  ],
  joborders: [
    { id: 1, client_id: 1, clinic_id: 1, description: 'Full crown set', status: 'in-progress', created_at: new Date().toISOString() },
    { id: 2, client_id: 2, clinic_id: 2, description: 'Partial denture', status: 'new', created_at: new Date().toISOString() }
  ],
  payments: []
};

fs.writeFileSync(filePath, JSON.stringify(initialData, null, 2), 'utf8');
console.log('Database file:', filePath);
