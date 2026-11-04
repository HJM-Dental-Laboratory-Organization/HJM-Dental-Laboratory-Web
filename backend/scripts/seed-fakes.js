#!/usr/bin/env node

/**
 * Advanced fake data seeder for HJM Dental Laboratory
 * Generates realistic test data and inserts directly into MySQL database
 * Supports concurrent worker pool for fast data generation
 * 
 * Usage: node scripts/seed-fakes.js [count]
 * Examples:
 *   node scripts/seed-fakes.js              # Default: 100 total fakes (5 clinics, 20 clients, 8 users, 50 job orders, 30 payments)
 *   node scripts/seed-fakes.js 500          # 500 total fakes (25 clinics, 100 clients, 40 users, 250 job orders, 150 payments)
 *   node scripts/seed-fakes.js 1000         # 1000 total fakes (50 clinics, 200 clients, 80 users, 500 job orders, 300 payments)
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const { generateRandomString } = require('../src/shared/utils/helpers');
const {
  generateFakeClinics,
  generateFakeClients,
  generateFakeUsers,
  generateFakeInvitations,
  generateFakeJobOrders,
  generateFakeBilling,
  generateFakePayments
} = require('../src/shared/utils/faker');

// Configuration
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'dental_lab_db',
  waitForConnections: true,
  connectionLimit: 50,
  queueLimit: 0
};

// Parse command line arguments
const args = process.argv.slice(2);
const count = parseInt(args[0]) || 100; // Single parameter controls all fake data

// Calculate proportional counts based on single input
const numClinics = Math.ceil(count * 0.05);      // 5% clinics
const numClients = Math.ceil(count * 0.2);       // 20% clients
const numUsers = Math.ceil(count * 0.08);        // 8% users
const numJobOrders = Math.ceil(count * 0.5);     // 50% job orders
const numPayments = Math.ceil(count * 0.3);      // 30% payments
const numWorkers = Math.ceil(count * 0.1) || 10; // 10% workers (min 10)

let pool;
let stats = {
  clinics: 0,
  clients: 0,
  users: 0,
  invitations: 0,
  jobOrders: 0,
  billing: 0,
  payments: 0,
  errors: 0
};

/**
 * Initialize database connection pool
 */
async function initializePool() {
  try {
    pool = mysql.createPool(config);
    const connection = await pool.getConnection();
    console.log('✅ Connected to database');
    connection.release();
  } catch (error) {
    console.error('❌ Failed to connect to database:', error.message);
    process.exit(1);
  }
}

/**
 * Clear existing fake data (optional)
 */
async function clearExistingData() {
  try {
    const connection = await pool.getConnection();
    
    console.log('🧹 Clearing existing data...');
    
    // Disable foreign key checks temporarily
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    
    // Delete in reverse dependency order
    const tables = [
      'payment',
      'statementofaccount_billing',
      'billing',
      'joborderassignment',
      'joborder_casetype',
      'joborder',
      'client',
      'clinic',
      'invitation',
      'password_reset',
      'activity_log',
      'user'
    ];
    
    for (const table of tables) {
      try {
        await connection.query(`DELETE FROM ${table}`);
      } catch (err) {
        // Table might not exist, continue
      }
    }
    
    // Re-enable foreign key checks
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    
    connection.release();
    console.log('✅ Existing data cleared');
  } catch (error) {
    console.error('⚠️  Warning clearing data:', error.message);
  }
}

/**
 * Insert clinics into database
 */
async function seedClinics() {
  try {
    const connection = await pool.getConnection();
    const clinics = generateFakeClinics(numClinics);
    
    for (const clinic of clinics) {
      try {
        await connection.query(
          'INSERT INTO clinic (clinicName, clinicAddress) VALUES (?, ?)',
          [clinic.clinicName, clinic.clinicAddress]
        );
        stats.clinics++;
      } catch (err) {
        console.error(`❌ Error inserting clinic: ${err.message}`);
        stats.errors++;
      }
    }
    
    connection.release();
    console.log(`✅ Seeded ${stats.clinics} clinics`);
  } catch (error) {
    console.error('❌ Error seeding clinics:', error.message);
    stats.errors++;
  }
}

/**
 * Get all clinic IDs from database
 */
async function getClinicIds() {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT clinicID FROM clinic');
    connection.release();
    return rows.map(row => row.clinicID);
  } catch (error) {
    console.error('❌ Error fetching clinic IDs:', error.message);
    return [];
  }
}

/**
 * Insert clients into database
 */
async function seedClients(clinicIds) {
  try {
    const connection = await pool.getConnection();
    const clients = generateFakeClients(numClients, clinicIds);
    
    for (const client of clients) {
      try {
        await connection.query(
          'INSERT INTO client (clientName, clinicID, contactInfo) VALUES (?, ?, ?)',
          [client.clientName, client.clinicID, client.contactInfo]
        );
        stats.clients++;
      } catch (err) {
        console.error(`❌ Error inserting client: ${err.message}`);
        stats.errors++;
      }
    }
    
    connection.release();
    console.log(`✅ Seeded ${stats.clients} clients`);
  } catch (error) {
    console.error('❌ Error seeding clients:', error.message);
    stats.errors++;
  }
}

/**
 * Get all client IDs from database
 */
async function getClientIds() {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT clientID FROM client');
    connection.release();
    return rows.map(row => row.clientID);
  } catch (error) {
    console.error('❌ Error fetching client IDs:', error.message);
    return [];
  }
}

/**
 * Insert users into database
 */
async function seedUsers() {
  try {
    const connection = await pool.getConnection();
    const users = generateFakeUsers(numUsers);
    
    for (const user of users) {
      try {
        const hashedPassword = await bcrypt.hash(user.password, 10);
        
        await connection.query(
          'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
          [user.username, user.email, hashedPassword, user.fullName, user.role, user.status]
        );
        stats.users++;
      } catch (err) {
        console.error(`❌ Error inserting user: ${err.message}`);
        stats.errors++;
      }
    }
    
    // Ensure default admin user exists
    const adminHash = await bcrypt.hash('admin123', 10);
    await connection.query(
      'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role)',
      ['admin', 'admin@hjmclinic.com', adminHash, 'Administrator', 'admin', 'active']
    );

    // Ensure default client and dentist accounts exist
    const clientHash = await bcrypt.hash('client123', 10);
    const [cRows] = await connection.query('SELECT clientID, clinicID FROM client LIMIT 2');
    const c1 = cRows[0]?.clientID || null;
    const cl1 = cRows[0]?.clinicID || null;
    const c2 = cRows[1]?.clientID || null;
    const cl2 = cRows[1]?.clinicID || null;

    await connection.query(
      'INSERT INTO user (username, email, password_hash, fullName, role, clientID, clinicID, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role), clientID = VALUES(clientID), clinicID = VALUES(clinicID)',
      ['smiledental', 'client@smiledental.com', clientHash, 'Dr. John Doe (Smile Dental)', 'client', c1, cl1, 'active']
    );
    await connection.query(
      'INSERT INTO user (username, email, password_hash, fullName, role, clientID, clinicID, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = VALUES(role), clientID = VALUES(clientID), clinicID = VALUES(clinicID)',
      ['dentist_maria', 'dentist@hjmclinic.com', clientHash, 'Dr. Maria Santos, DMD', 'dentist', c2, cl2, 'active']
    );

    connection.release();
    console.log(`✅ Seeded ${stats.users} users (including dedicated admin and client portal credentials)`);
  } catch (error) {
    console.error('❌ Error seeding users:', error.message);
    stats.errors++;
  }
}

/**
 * Insert invitations into database
 */
async function seedInvitations() {
  try {
    const connection = await pool.getConnection();
    const invitations = generateFakeInvitations(5);
    
    for (const invitation of invitations) {
      try {
        await connection.query(
          'INSERT INTO invitation (email, token, role, status, expiresAt) VALUES (?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 7 DAY))',
          [invitation.email, invitation.token, invitation.role, 'pending']
        );
        stats.invitations++;
      } catch (err) {
        console.error(`❌ Error inserting invitation: ${err.message}`);
        stats.errors++;
      }
    }
    
    connection.release();
    console.log(`✅ Seeded ${stats.invitations} invitations`);
  } catch (error) {
    console.error('❌ Error seeding invitations:', error.message);
    stats.errors++;
  }
}

/**
 * Seed job orders with worker pool
 */
async function seedJobOrdersWithWorkers(clientIds) {
  return new Promise((resolve) => {
    const jobOrders = generateFakeJobOrders(numJobOrders, clientIds);
    const queue = jobOrders.map((order, index) => ({ order, index }));
    let processed = 0;
    let activeWorkers = 0;

    const processJob = async () => {
      if (queue.length === 0) {
        if (activeWorkers === 0) {
          console.log(`✅ Seeded ${stats.jobOrders} job orders`);
          resolve();
        }
        return;
      }

      activeWorkers++;
      const { order, index } = queue.shift();

      try {
        const connection = await pool.getConnection();
        
        await connection.query(
          `INSERT INTO joborder 
           (clientID, caseID, technicianID, patientName, dateAdded, timeAdded, 
            jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, 
            completionDate, note, remarks) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            order.clientID,
            order.caseID,
            order.technicianID,
            order.patientName,
            order.dateAdded,
            order.timeAdded,
            order.jobOrderStatus,
            order.jobOrderDescription,
            order.jobOrderQuantity,
            order.dueDate,
            order.completionDate,
            order.note,
            order.remarks
          ]
        );
        
        stats.jobOrders++;
        processed++;
        
        if (processed % 10 === 0) {
          process.stdout.write(`\r  Processing job orders: ${processed}/${numJobOrders}`);
        }
        
        connection.release();
      } catch (error) {
        console.error(`\n❌ Error inserting job order ${index}: ${error.message}`);
        stats.errors++;
      }

      activeWorkers--;
      processJob();
    };

    // Start worker pool
    for (let i = 0; i < numWorkers; i++) {
      processJob();
    }
  });
}

/**
 * Get all job order IDs from database
 */
async function getJobOrderIds() {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT jobOrderID FROM joborder');
    connection.release();
    return rows.map(row => row.jobOrderID);
  } catch (error) {
    console.error('❌ Error fetching job order IDs:', error.message);
    return [];
  }
}

/**
 * Seed billing with worker pool
 */
async function seedBillingWithWorkers(jobOrderIds) {
  return new Promise((resolve) => {
    const billings = generateFakeBilling(numPayments, jobOrderIds);
    const queue = billings.map((billing, index) => ({ billing, index }));
    let processed = 0;
    let activeWorkers = 0;

    const processJob = async () => {
      if (queue.length === 0) {
        if (activeWorkers === 0) {
          console.log(`\n✅ Seeded ${stats.billing} billing records`);
          resolve();
        }
        return;
      }

      activeWorkers++;
      const { billing, index } = queue.shift();

      try {
        const connection = await pool.getConnection();
        
        await connection.query(
          `INSERT INTO billing 
           (jobOrderID, totalAmount, billingDate, paymentDate, status) 
           VALUES (?, ?, ?, ?, ?)`,
          [
            billing.jobOrderID,
            billing.totalAmount,
            billing.billingDate,
            billing.paymentDate,
            billing.status
          ]
        );
        
        stats.billing++;
        processed++;
        
        if (processed % 10 === 0) {
          process.stdout.write(`\r  Processing billing: ${processed}/${numPayments}`);
        }
        
        connection.release();
      } catch (error) {
        console.error(`\n❌ Error inserting billing ${index}: ${error.message}`);
        stats.errors++;
      }

      activeWorkers--;
      processJob();
    };

    // Start worker pool
    for (let i = 0; i < numWorkers; i++) {
      processJob();
    }
  });
}

/**
 * Get all billing IDs from database
 */
async function getBillingIds() {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query('SELECT billingID FROM billing');
    connection.release();
    return rows.map(row => row.billingID);
  } catch (error) {
    console.error('❌ Error fetching billing IDs:', error.message);
    return [];
  }
}

/**
 * Seed payments with worker pool
 */
async function seedPaymentsWithWorkers(billingIds) {
  return new Promise((resolve) => {
    const payments = generateFakePayments(numPayments, billingIds);
    const queue = payments.map((payment, index) => ({ payment, index }));
    let processed = 0;
    let activeWorkers = 0;

    const processJob = async () => {
      if (queue.length === 0) {
        if (activeWorkers === 0) {
          console.log(`\n✅ Seeded ${stats.payments} payments`);
          resolve();
        }
        return;
      }

      activeWorkers++;
      const { payment, index } = queue.shift();

      try {
        const connection = await pool.getConnection();
        
        await connection.query(
          `INSERT INTO payment 
           (billingID, paymentMethod, amountPaid, paymentDate, referenceNumber) 
           VALUES (?, ?, ?, ?, ?)`,
          [
            payment.billingID,
            payment.paymentMethod,
            payment.amountPaid,
            payment.paymentDate,
            payment.referenceNumber
          ]
        );
        
        stats.payments++;
        processed++;
        
        if (processed % 10 === 0) {
          process.stdout.write(`\r  Processing payments: ${processed}/${numPayments}`);
        }
        
        connection.release();
      } catch (error) {
        console.error(`\n❌ Error inserting payment ${index}: ${error.message}`);
        stats.errors++;
      }

      activeWorkers--;
      processJob();
    };

    // Start worker pool
    for (let i = 0; i < numWorkers; i++) {
      processJob();
    }
  });
}

/**
 * Print final statistics
 */
function printStats() {
  const totalInserted = stats.clinics + stats.clients + stats.users + 
                       stats.invitations + stats.jobOrders + stats.billing + stats.payments;
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 FAKE DATA SEEDING COMPLETE');
  console.log('='.repeat(60));
  console.log(`  Clinics:      ${stats.clinics}`);
  console.log(`  Clients:      ${stats.clients}`);
  console.log(`  Users:        ${stats.users}`);
  console.log(`  Invitations:  ${stats.invitations}`);
  console.log(`  Job Orders:   ${stats.jobOrders}`);
  console.log(`  Billing:      ${stats.billing}`);
  console.log(`  Payments:     ${stats.payments}`);
  console.log(`  ─────────────────────`);
  console.log(`  Total:        ${totalInserted}`);
  console.log(`  Errors:       ${stats.errors}`);
  console.log('='.repeat(60) + '\n');
}

/**
 * Main execution
 */
async function main() {
  const startTime = Date.now();
  
  console.log('\n🎲 Starting fake data generation...\n');
  console.log(`Configuration:`);
  console.log(`  Total Count:  ${count}`);
  console.log(`  Clinics:      ${numClinics}`);
  console.log(`  Clients:      ${numClients}`);
  console.log(`  Users:        ${numUsers}`);
  console.log(`  Job Orders:   ${numJobOrders}`);
  console.log(`  Billing:      ${numPayments}`);
  console.log(`  Payments:     ${numPayments}`);
  console.log(`  Workers:      ${numWorkers}\n`);

  try {
    await initializePool();
    await clearExistingData();
    
    // Seed in dependency order
    await seedClinics();
    const clinicIds = await getClinicIds();
    
    await seedClients(clinicIds);
    const clientIds = await getClientIds();
    
    await seedUsers();
    await seedInvitations();
    
    await seedJobOrdersWithWorkers(clientIds);
    const jobOrderIds = await getJobOrderIds();
    
    await seedBillingWithWorkers(jobOrderIds);
    const billingIds = await getBillingIds();
    
    await seedPaymentsWithWorkers(billingIds);
    
    printStats();
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`⏱️  Completed in ${duration}s\n`);
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('❌ Fatal error:', error.message);
    if (pool) await pool.end();
    process.exit(1);
  }
}

// Run the seeder
main();
