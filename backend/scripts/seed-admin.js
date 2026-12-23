#!/usr/bin/env node

/**
 * Admin account seeder for HJM Dental Laboratory
 * Creates a default admin user in the database
 * 
 * Usage: node scripts/seed-admin.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

// Configuration
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'dental_lab_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Admin credentials from .env
const adminEmail = process.env.ADMIN_EMAIL || 'admin1@gmail.com';
const adminPassword = process.env.ADMIN_PASSWORD || 'Password123*';
const adminUsername = 'admin';

let pool;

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
 * Create admin user
 */
async function createAdminUser() {
  try {
    const connection = await pool.getConnection();
    
    console.log('\n🔐 Creating admin account...\n');
    
    // Check if admin already exists
    const [existingAdmin] = await connection.query(
      'SELECT userID FROM user WHERE email = ? OR username = ?',
      [adminEmail, adminUsername]
    );
    
    if (existingAdmin.length > 0) {
      console.log('⚠️  Admin account already exists');
      connection.release();
      return false;
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);
    
    // Insert admin user
    await connection.query(
      `INSERT INTO user (username, email, password_hash, fullName, role, status) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [adminUsername, adminEmail, hashedPassword, 'Administrator', 'admin', 'active']
    );
    
    connection.release();
    console.log('✅ Admin account created successfully\n');
    console.log('Admin Credentials:');
    console.log(`  Email:    ${adminEmail}`);
    console.log(`  Username: ${adminUsername}`);
    console.log(`  Password: ${adminPassword}`);
    console.log(`  Role:     admin\n`);
    
    return true;
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    return false;
  }
}

/**
 * Main execution
 */
async function main() {
  try {
    await initializePool();
    await createAdminUser();
    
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
