const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'hjm_db',
  waitForConnections: true,
  connectionLimit: 10
});

async function getClients() {
  const [rows] = await pool.query('SELECT * FROM clients ORDER BY id ASC');
  return rows;
}

async function addClient(client) {
  const [result] = await pool.execute(
    'INSERT INTO clients (name, email, created_at) VALUES (?, ?, ?)',
    [client.name, client.email, new Date()]
  );
  const [rows] = await pool.execute('SELECT * FROM clients WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function getClinics() {
  const [rows] = await pool.query('SELECT * FROM clinics ORDER BY id ASC');
  return rows;
}

async function getJobOrders() {
  const [rows] = await pool.query(`
    SELECT j.*, c.name as client_name, cl.name as clinic_name 
    FROM joborders j 
    LEFT JOIN clients c ON j.client_id = c.id 
    LEFT JOIN clinics cl ON j.clinic_id = cl.id 
    ORDER BY j.id ASC
  `);
  return rows;
}

// Initialize database and tables if they don't exist
async function initDatabase() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || ''
  });

  await conn.execute(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'hjm_db'}
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  
  await conn.execute(`USE ${process.env.DB_NAME || 'hjm_db'}`);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS clients (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255),
      created_at DATETIME
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS clinics (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      address VARCHAR(255),
      phone VARCHAR(50)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS joborders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      client_id INT NOT NULL,
      clinic_id INT NOT NULL,
      description TEXT,
      status VARCHAR(50),
      created_at DATETIME,
      FOREIGN KEY (client_id) REFERENCES clients(id),
      FOREIGN KEY (clinic_id) REFERENCES clinics(id)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      joborder_id INT,
      amount DECIMAL(10,2),
      paid_at DATETIME,
      FOREIGN KEY (joborder_id) REFERENCES joborders(id)
    )
  `);

  await conn.end();
}

module.exports = {
  getClients,
  addClient,
  getClinics,
  getJobOrders,
  initDatabase,
  pool // exported for migrations
};