// Seed database with sample data for each table
async function seedDatabase() {
  try {
    // Realistic sample data arrays
    const clinicNames = [
      'Downtown Dental Care', 'Smile Studio', 'Bright Smiles Clinic', 'Pearl Dental', 'Family Dental Center',
      'Sunrise Dental', 'Metro Dental Group', 'Happy Teeth Clinic', 'Elite Dental', 'Gentle Dental',
      'Crown Dental', 'Dental Arts', 'Modern Dental', 'Care Dental', 'Smile Makers',
      'Dental Solutions', 'Prime Dental', 'Tooth & Co.', 'Dental Avenue', 'Smileworks'
    ];
    const clinicAddresses = [
      '123 Main St', '456 Oak Ave', '789 Pine Rd', '101 Maple Blvd', '202 Elm St',
      '303 Cedar Ave', '404 Spruce Rd', '505 Birch Blvd', '606 Walnut St', '707 Chestnut Ave',
      '808 Willow Rd', '909 Aspen Blvd', '111 Poplar St', '212 Sycamore Ave', '313 Redwood Rd',
      '414 Magnolia Blvd', '515 Palm St', '616 Cypress Ave', '717 Hickory Rd', '818 Alder Blvd'
    ];
    const clientNames = [
      'Michael Smith', 'Sarah Adams', 'James Cruz', 'Maria Gomez', 'Robert Lee',
      'Patricia Brown', 'David Wilson', 'Jennifer Taylor', 'John Martinez', 'Emily Clark',
      'Daniel Lewis', 'Jessica Hall', 'Matthew Young', 'Ashley King', 'Joshua Wright',
      'Sophia Green', 'Ryan Baker', 'Olivia Scott', 'Andrew Turner', 'Grace Evans'
    ];
    const clientPhones = [
      '09171234567', '09181234567', '09191234567', '09201234567', '09211234567',
      '09221234567', '09231234567', '09241234567', '09251234567', '09261234567',
      '09271234567', '09281234567', '09291234567', '09301234567', '09311234567',
      '09321234567', '09331234567', '09341234567', '09351234567', '09361234567'
    ];
    const technicianNames = [
      'Alex Rivera', 'Brian Tan', 'Carla Lim', 'Dennis Yu', 'Ella Santos',
      'Francis Ong', 'Gina Chua', 'Henry Go', 'Ivy Chan', 'Jackie Sy',
      'Kevin Lee', 'Liza Cruz', 'Manny Reyes', 'Nina Torres', 'Oscar Dela Cruz',
      'Paula Ramos', 'Quincy Uy', 'Rita Gomez', 'Sam Bautista', 'Tina Flores'
    ];
    const technicianEmails = technicianNames.map((name, i) => `${name.toLowerCase().replace(/ /g, '.')}@dentaltech.com`);
    const technicianPhones = clientPhones;
    const caseTypes = [
      'Retainer', 'PFM Crown', 'Denture', 'Bridge', 'Implant',
      'Whitening', 'Extraction', 'Filling', 'Root Canal', 'Veneer',
      'Cleaning', 'Braces', 'Inlay', 'Onlay', 'Crown Lengthening',
      'Gum Surgery', 'Bonding', 'Sealant', 'Space Maintainer', 'Mouthguard'
    ];
    const casePrices = [1500, 2500, 1200, 3500, 5000, 2000, 1000, 800, 3000, 4000, 900, 6000, 1800, 2200, 2700, 3200, 1100, 1300, 1400, 1600];

    // Add 20 sample clinics
    let clinicIDs = [];
    for (let i = 0; i < 20; i++) {
      const [res] = await pool.execute("INSERT INTO clinic (clinicName, clinicAddress) VALUES (?, ?)", [
        clinicNames[i], clinicAddresses[i]
      ]);
      clinicIDs.push(res.insertId || i + 1);
    }

    // Add 20 sample clients
    let clientIDs = [];
    for (let i = 0; i < 20; i++) {
      const clinicID = clinicIDs[i % clinicIDs.length];
      const [res] = await pool.execute("INSERT INTO client (clinicID, clientName, contactInfo) VALUES (?, ?, ?)", [
        clinicID, clientNames[i], clientPhones[i]
      ]);
      clientIDs.push(res.insertId || i + 1);
    }

    // Add 20 sample case types
    let caseIDs = [];
    for (let i = 0; i < 20; i++) {
      const [res] = await pool.execute("INSERT INTO casetype (caseDescription, completionTime, price) VALUES (?, ?, ?)", [
        caseTypes[i], 5 + (i % 10), casePrices[i]
      ]);
      caseIDs.push(res.insertId || i + 1);
    }

    // Add 20 sample dental technicians
    let techIDs = [];
    for (let i = 0; i < 20; i++) {
      const [res] = await pool.execute("INSERT INTO dentaltechnician (technicianName, email, contactInfo, status) VALUES (?, ?, ?, ?)", [
        technicianNames[i], technicianEmails[i], technicianPhones[i], i % 2 === 0 ? 'active' : 'inactive'
      ]);
      techIDs.push(res.insertId || i + 1);
    }

    // Add 20 sample job orders
    let jobOrderIDs = [];
    for (let i = 0; i < 20; i++) {
      const clientID = clientIDs[i % clientIDs.length];
      const caseID = caseIDs[i % caseIDs.length];
      const techID = techIDs[i % techIDs.length];
      const statusArr = ['new', 'in-progress', 'completed', 'cancelled'];
      const status = statusArr[i % statusArr.length];
      const [res] = await pool.execute("INSERT INTO joborder (clientID, caseID, technicianID, patientName, timeAdded, dateAdded, jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, completionDate, note, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [
        clientID,
        caseID,
        techID,
        clientNames[i],
        `08:${String(i + 10).padStart(2, '0')}:00`,
        `2025-11-${String((i % 28) + 1).padStart(2, '0')}`,
        status,
        `${caseTypes[i]} for ${clientNames[i]}`,
        1 + (i % 3),
        `2025-12-${String((i % 28) + 1).padStart(2, '0')}`,
        null,
        `Note for ${caseTypes[i]} order`,
        `Remark for ${clientNames[i]}`
      ]);
      jobOrderIDs.push(res.insertId || i + 1);
    }

    console.log('Database seeded with 20 sample records per table.');
  } catch (err) {
    console.error('Error seeding database:', err);
    throw err;
  }
}

// Load environment variables first
require('dotenv').config();

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'dental_lab_db',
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
  const [[totalOrderCount]] = await pool.query('SELECT COUNT(*) as count FROM joborder');
  const [[acceptedCount]] = await pool.query("SELECT COUNT(*) as count FROM joborder WHERE jobOrderStatus = 'accepted'");
  const [[declinedCount]] = await pool.query("SELECT COUNT(*) as count FROM joborder WHERE jobOrderStatus = 'declined'");
  const [[pendingCount]] = await pool.query("SELECT COUNT(*) as count FROM joborder WHERE jobOrderStatus IN ('new', 'in-progress', 'pending')");
  
  return {
    totalClients: clientCount.count,
    totalClinics: clinicCount.count,
    totalCases: totalOrderCount.count,
    acceptedCount: acceptedCount.count,
    declinedCount: declinedCount.count,
    pendingCount: pendingCount.count,
    activeOrders: pendingCount.count
  };
}

// Get recent activity logs from job order updates
async function getRecentActivityLogs(limit = 10) {
  try {
    const [logs] = await pool.query(`
      SELECT 
        jobOrderID as id,
        jobOrderNumber as case_id,
        jobOrderStatus as action,
        updatedAt as created_at,
        'Job Order Updated' as message
      FROM joborder
      ORDER BY updatedAt DESC
      LIMIT ?
    `, [limit]);
    return logs || [];
  } catch (err) {
    console.error('Error fetching activity logs:', err.message);
    return [];
  }
}

// Get job order status breakdown
async function getJobOrderStatusBreakdown() {
  try {
    const [results] = await pool.query(`
      SELECT 
        jobOrderStatus,
        COUNT(*) as count
      FROM joborder
      GROUP BY jobOrderStatus
    `);
    
    const breakdown = {
      accepted: 0,
      declined: 0,
      pending: 0,
      new: 0,
      'in-progress': 0
    };
    
    results.forEach(row => {
      if (breakdown.hasOwnProperty(row.jobOrderStatus)) {
        breakdown[row.jobOrderStatus] = row.count;
      }
    });
    
    return breakdown;
  } catch (err) {
    console.error('Error fetching status breakdown:', err.message);
    return {};
  }
}

// Get daily case statistics for the past N days
async function getDailyCaseStats(days = 10) {
  try {
    const [results] = await pool.query(`
      SELECT 
        DATE(createdAt) as date,
        COUNT(*) as count
      FROM joborder
      WHERE createdAt >= DATE_SUB(NOW(), INTERVAL ? DAY)
      GROUP BY DATE(createdAt)
      ORDER BY date ASC
    `, [days]);
    
    // Fill in missing dates with 0
    const dateMap = {};
    results.forEach(row => {
      dateMap[row.date] = row.count;
    });
    
    const dailyData = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      dailyData.push({
        date: dateStr,
        count: dateMap[dateStr] || 0
      });
    }
    
    return dailyData;
  } catch (err) {
    console.error('Error fetching daily stats:', err.message);
    return [];
  }
}

// User management functions
async function getUsers() {
  try {
    const [rows] = await pool.query('SELECT userID, username, email, fullName, role, status FROM user ORDER BY userID ASC');
    return rows;
  } catch (err) {
    console.error('Error fetching users:', err.message);
    return [];
  }
}

async function findUserByEmail(email) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM user WHERE email = ?',
      [email]
    );
    return rows[0] || null;
  } catch (err) {
    console.error('Error finding user by email:', err.message);
    return null;
  }
}

async function addUser(user) {
  try {
    const [result] = await pool.execute(
      'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [
        user.username || user.email,
        user.email,
        user.password_hash || user.password,
        user.fullName || user.name,
        user.role || 'staff',
        user.status || 'active'
      ]
    );
    const [rows] = await pool.execute('SELECT * FROM user WHERE userID = ?', [result.insertId]);
    return rows[0];
  } catch (err) {
    console.error('Error adding user:', err.message);
    throw err;
  }
}

// Invitation management functions
async function getInvitations() {
  try {
    const [rows] = await pool.query('SELECT * FROM invitation ORDER BY invitationID DESC');
    return rows;
  } catch (err) {
    console.error('Error fetching invitations:', err.message);
    return [];
  }
}

async function addInvitation(invite) {
  try {
    const [result] = await pool.execute(
      'INSERT INTO invitation (email, code, status, createdBy) VALUES (?, ?, ?, ?)',
      [
        invite.email,
        invite.code,
        invite.status || 'pending',
        invite.createdBy || 'admin'
      ]
    );
    const [rows] = await pool.execute('SELECT * FROM invitation WHERE invitationID = ?', [result.insertId]);
    return rows[0];
  } catch (err) {
    console.error('Error adding invitation:', err.message);
    throw err;
  }
}

async function updateInvitation(code, updates) {
  try {
    await pool.execute(
      'UPDATE invitation SET status = ? WHERE code = ?',
      [updates.status, code]
    );
    const [rows] = await pool.execute('SELECT * FROM invitation WHERE code = ?', [code]);
    return rows[0];
  } catch (err) {
    console.error('Error updating invitation:', err.message);
    throw err;
  }
}

// Password reset functions
async function addPasswordReset(reset) {
  try {
    const [result] = await pool.execute(
      'INSERT INTO password_reset (email, token, expiresAt) VALUES (?, ?, ?)',
      [
        reset.email,
        reset.token,
        reset.expiresAt
      ]
    );
    const [rows] = await pool.execute('SELECT * FROM password_reset WHERE resetID = ?', [result.insertId]);
    return rows[0];
  } catch (err) {
    console.error('Error adding password reset:', err.message);
    throw err;
  }
}

async function getPasswordReset(token) {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM password_reset WHERE token = ? AND expiresAt > NOW()',
      [token]
    );
    return rows[0] || null;
  } catch (err) {
    console.error('Error getting password reset:', err.message);
    return null;
  }
}

async function deletePasswordReset(token) {
  try {
    await pool.execute('DELETE FROM password_reset WHERE token = ?', [token]);
  } catch (err) {
    console.error('Error deleting password reset:', err.message);
  }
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
  // Clients
  getClients,
  addClient,
  // Clinics
  getClinics,
  addClinic,
  updateClinic,
  // Job Orders
  getJobOrders,
  addJobOrder,
  getRecentJobOrders,
  // Dashboard
  getDashboardStats,
  // Users
  getUsers,
  findUserByEmail,
  addUser,
  // Invitations
  getInvitations,
  addInvitation,
  updateInvitation,
  // Password Resets
  addPasswordReset,
  getPasswordReset,
  deletePasswordReset,
  // Dashboard & Analytics
  getRecentActivityLogs,
  getJobOrderStatusBreakdown,
  getDailyCaseStats,
  // Database
  initDatabase,
  seedDatabase,
  pool // exported for migrations
};

// CLI entry point for reseeding
if (require.main === module) {
  (async () => {
    console.log('Initializing database...');
    await initDatabase();
    console.log('Seeding database with sample data...');
    await seedDatabase();
    console.log('Database initialization and seeding complete.');
    process.exit(0);
  })().catch(err => {
    console.error('Error during database initialization/seeding:', err);
    process.exit(1);
  });
}