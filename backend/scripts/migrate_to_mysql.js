const fs = require('fs');
const path = require('path');
const { pool, initDatabase } = require('./db_mysql');

const jsonPath = path.join(__dirname, 'data', 'db.json');

async function migrateData() {
  console.log('Reading JSON data...');
  const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

  // Migrate clients
  console.log('Migrating clients...');
  for (const client of jsonData.clients) {
    await pool.execute(
      'INSERT INTO clients (id, name, email, created_at) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), email=VALUES(email)',
      [client.id, client.name, client.email, new Date(client.created_at)]
    );
  }

  // Migrate clinics
  console.log('Migrating clinics...');
  for (const clinic of jsonData.clinics) {
    await pool.execute(
      'INSERT INTO clinics (id, name, address, phone) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name=VALUES(name), address=VALUES(address), phone=VALUES(phone)',
      [clinic.id, clinic.name, clinic.address, clinic.phone]
    );
  }

  // Migrate job orders
  console.log('Migrating job orders...');
  for (const job of jsonData.joborders) {
    await pool.execute(
      'INSERT INTO joborders (id, client_id, clinic_id, description, status, created_at) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE description=VALUES(description), status=VALUES(status)',
      [job.id, job.client_id, job.clinic_id, job.description, job.status, new Date(job.created_at)]
    );
  }

  console.log('Migration complete!');
  await pool.end();
}

// Run migration
console.log('Initializing database...');
initDatabase()
  .then(() => {
    console.log('Database initialized, starting migration...');
    return migrateData();
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });