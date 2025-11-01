// Seed database with sample data for each table
async function seedDatabase() {
  try {
    // Add 20 sample clinics
    let clinicIDs = [];
    for (let i = 1; i <= 20; i++) {
      const [res] = await pool.execute("INSERT INTO clinic (clinicName, clinicAddress) VALUES (?, ?)", [
        `Clinic ${i}`, `Address ${i}`
      ]);
      clinicIDs.push(res.insertId || i);
    }

    // Add 20 sample clients
    let clientIDs = [];
    for (let i = 1; i <= 20; i++) {
      const clinicID = clinicIDs[i % clinicIDs.length];
      const [res] = await pool.execute("INSERT INTO client (clinicID, clientName, contactInfo) VALUES (?, ?, ?)", [
        clinicID, `Client ${i}`, `0917${String(1000000 + i).slice(-7)}`
      ]);
      clientIDs.push(res.insertId || i);
    }

    // Add 20 sample case types
    let caseIDs = [];
    for (let i = 1; i <= 20; i++) {
      const [res] = await pool.execute("INSERT INTO casetype (caseDescription, completionTime, price) VALUES (?, ?, ?)", [
        `CaseType ${i}`, 5 + (i % 10), 1000 + i * 100
      ]);
      caseIDs.push(res.insertId || i);
    }

    // Add 20 sample dental technicians
    let techIDs = [];
    for (let i = 1; i <= 20; i++) {
      const [res] = await pool.execute("INSERT INTO dentaltechnician (technicianName, email, contactInfo, status) VALUES (?, ?, ?, ?)", [
        `Technician ${i}`, `tech${i}@email.com`, `0918${String(1000000 + i).slice(-7)}`, i % 2 === 0 ? 'active' : 'inactive'
      ]);
      techIDs.push(res.insertId || i);
    }

    // Add 20 sample job orders
    let jobOrderIDs = [];
    for (let i = 1; i <= 20; i++) {
      const clientID = clientIDs[i % clientIDs.length];
      const caseID = caseIDs[i % caseIDs.length];
      const techID = techIDs[i % techIDs.length];
      const statusArr = ['new', 'in-progress', 'completed', 'cancelled'];
      const status = statusArr[i % statusArr.length];
      const [res] = await pool.execute("INSERT INTO joborder (clientID, caseID, technicianID, patientName, timeAdded, dateAdded, jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, completionDate, note, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [
        clientID,
        caseID,
        techID,
        `Patient ${i}`,
        `08:${String(i).padStart(2, '0')}:00`,
        `2025-11-${String((i % 28) + 1).padStart(2, '0')}`,
        status,
        `JobOrder ${i} description`,
        1 + (i % 3),
        `2025-12-${String((i % 28) + 1).padStart(2, '0')}`,
        null,
        `Note ${i}`,
        `Remark ${i}`
      ]);
      jobOrderIDs.push(res.insertId || i);
    }

    console.log('Database seeded with 20 sample records per table.');
  } catch (err) {
    console.error('Error seeding database:', err);
    throw err;
  }
}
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
  const [rows] = await pool.query('SELECT * FROM client ORDER BY clientID ASC');
  return rows;
}

async function addClient(client) {
  const [result] = await pool.execute(
    'INSERT INTO client (clinicID, clientName, contactInfo) VALUES (?, ?, ?)',
    [client.clinicID || null, client.clientName, client.contactInfo || null]
  );
  const [rows] = await pool.execute('SELECT * FROM client WHERE clientID = ?', [result.insertId]);
  return rows[0];
}


async function getClinics() {
  const [rows] = await pool.query('SELECT * FROM clinic ORDER BY clinicID ASC');
  return rows;
}

async function addClinic(clinic) {
  const [result] = await pool.execute(
    'INSERT INTO clinic (clinicName, clinicAddress) VALUES (?, ?)',
    [clinic.name, clinic.address || null]
  );
  const [rows] = await pool.execute('SELECT * FROM clinic WHERE clinicID = ?', [result.insertId]);
  return rows[0];
}

async function updateClinic(id, clinic) {
  await pool.execute(
    'UPDATE clinic SET clinicName = ?, clinicAddress = ? WHERE clinicID = ?',
    [clinic.name, clinic.address || null, id]
  );
  const [rows] = await pool.execute('SELECT * FROM clinic WHERE clinicID = ?', [id]);
  return rows[0];
}


async function addJobOrder(order) {
  const [result] = await pool.execute(
    'INSERT INTO joborder (clientID, caseID, technicianID, patientName, timeAdded, dateAdded, jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, completionDate, note, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      order.clientID,
      order.caseID || null,
      order.technicianID || null,
      order.patientName || null,
      order.timeAdded || null,
      order.dateAdded || null,
      order.jobOrderStatus || 'new',
      order.jobOrderDescription || null,
      order.jobOrderQuantity || 1,
      order.dueDate || null,
      order.completionDate || null,
      order.note || null,
      order.remarks || null
    ]
  );
  const [rows] = await pool.execute('SELECT * FROM joborder WHERE jobOrderID = ?', [result.insertId]);
  return rows[0];
}


async function getJobOrders() {
  const [rows] = await pool.query(`
    SELECT j.*, c.clientName as client_name, cl.clinicName as clinic_name 
    FROM joborder j 
    LEFT JOIN client c ON j.clientID = c.clientID 
    LEFT JOIN clinic cl ON c.clinicID = cl.clinicID 
    ORDER BY j.jobOrderID ASC
  `);
  return rows;
}

async function getRecentJobOrders(limit = 5) {
  const [rows] = await pool.query(`
    SELECT j.*, c.clientName as client_name, cl.clinicName as clinic_name 
    FROM joborder j 
    LEFT JOIN client c ON j.clientID = c.clientID 
    LEFT JOIN clinic cl ON c.clinicID = cl.clinicID 
    ORDER BY j.jobOrderID DESC
    LIMIT ?
  `, [limit]);
  return rows;
}

async function getDashboardStats() {
  const [[clientCount]] = await pool.query('SELECT COUNT(*) as count FROM client');
  const [[clinicCount]] = await pool.query('SELECT COUNT(*) as count FROM clinic');
  const [[activeOrderCount]] = await pool.query("SELECT COUNT(*) as count FROM joborder WHERE jobOrderStatus IN ('new', 'in-progress')");
  
  return {
    totalClients: clientCount.count,
    totalClinics: clinicCount.count,
    activeOrders: activeOrderCount.count
  };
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
  await conn.query(`USE ${process.env.DB_NAME || 'hjm_db'}`);

  // ERD-based tables
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS clinic (
      clinicID INT AUTO_INCREMENT PRIMARY KEY,
      clinicName VARCHAR(50),
      clinicAddress VARCHAR(255)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS client (
      clientID INT AUTO_INCREMENT PRIMARY KEY,
      clinicID INT,
      clientName VARCHAR(50),
      contactInfo VARCHAR(100),
      FOREIGN KEY (clinicID) REFERENCES clinic(clinicID)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS casetype (
      caseID INT AUTO_INCREMENT PRIMARY KEY,
      caseDescription TEXT,
      completionTime INT,
      price DECIMAL(10,2)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS dentaltechnician (
      technicianID INT AUTO_INCREMENT PRIMARY KEY,
      technicianName VARCHAR(50),
      email VARCHAR(50),
      contactInfo VARCHAR(11),
      status ENUM('active','inactive')
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS joborder (
      jobOrderID INT AUTO_INCREMENT PRIMARY KEY,
      clientID INT,
      caseID INT,
      technicianID INT,
      patientName VARCHAR(50),
      timeAdded TIME,
      dateAdded DATE,
      jobOrderStatus ENUM('new','in-progress','completed','cancelled'),
      jobOrderDescription TEXT,
      jobOrderQuantity INT,
      dueDate DATE,
      completionDate DATE,
      note TEXT,
      remarks TEXT,
      imgAttachment LONGBLOB,
      FOREIGN KEY (clientID) REFERENCES client(clientID),
      FOREIGN KEY (caseID) REFERENCES casetype(caseID),
      FOREIGN KEY (technicianID) REFERENCES dentaltechnician(technicianID)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS joborder_casetype (
      JobOrder_CaseTypeID INT AUTO_INCREMENT PRIMARY KEY,
      jobOrderID INT,
      caseID INT,
      FOREIGN KEY (jobOrderID) REFERENCES joborder(jobOrderID),
      FOREIGN KEY (caseID) REFERENCES casetype(caseID)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS joborderassignment (
      assignmentID INT AUTO_INCREMENT PRIMARY KEY,
      jobOrderID INT,
      technicianID INT,
      assignedDate DATE,
      taskDescription TEXT,
      FOREIGN KEY (jobOrderID) REFERENCES joborder(jobOrderID),
      FOREIGN KEY (technicianID) REFERENCES dentaltechnician(technicianID)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS statementofaccount (
      soaID INT AUTO_INCREMENT PRIMARY KEY,
      clientID INT,
      paymentDate DATE,
      totalAmount DECIMAL(10,2),
      FOREIGN KEY (clientID) REFERENCES client(clientID)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS billing (
      billingID INT AUTO_INCREMENT PRIMARY KEY,
      jobOrderID INT,
      totalAmount INT,
      billingDate DATE,
      paymentDate DATE,
      status ENUM('pending','paid','cancelled'),
      FOREIGN KEY (jobOrderID) REFERENCES joborder(jobOrderID)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS payment (
      paymentID INT AUTO_INCREMENT PRIMARY KEY,
      billingID INT,
      paymentMethod ENUM('cash','card','online'),
      amountPaid DECIMAL(10,2),
      paymentDate DATE,
      referenceNumber VARCHAR(100),
      FOREIGN KEY (billingID) REFERENCES billing(billingID)
    )
  `);

  await conn.execute(`
    CREATE TABLE IF NOT EXISTS statementofaccount_billing (
      soa_billingID INT AUTO_INCREMENT PRIMARY KEY,
      billingID INT,
      soaID INT,
      FOREIGN KEY (billingID) REFERENCES billing(billingID),
      FOREIGN KEY (soaID) REFERENCES statementofaccount(soaID)
    )
  `);

  await conn.end();
}

module.exports = {
  getClients,
  addClient,
  getClinics,
  addClinic,
  updateClinic,
  getJobOrders,
  addJobOrder,
  getRecentJobOrders,
  getDashboardStats,
  initDatabase,
  seedDatabase,
  pool // exported for migrations
};