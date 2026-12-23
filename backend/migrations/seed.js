/**
 * Database Seeder - Populate MySQL with standard case types
 * Usage: npm run seed
 */

const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'dental_lab_db'
};

const CASE_TYPES = [
  { caseDescription: 'Full Denture', completionTime: 48, price: 500.00 },
  { caseDescription: 'Partial Denture', completionTime: 36, price: 350.00 },
  { caseDescription: 'Full Crown', completionTime: 24, price: 200.00 },
  { caseDescription: 'Bridge - 3 Units', completionTime: 36, price: 450.00 },
  { caseDescription: 'Inlay/Onlay', completionTime: 18, price: 150.00 },
  { caseDescription: 'Veneer', completionTime: 20, price: 180.00 },
  { caseDescription: 'Implant Crown', completionTime: 48, price: 600.00 },
  { caseDescription: 'Temporary Crown', completionTime: 8, price: 80.00 },
  { caseDescription: 'Bleaching Tray', completionTime: 12, price: 100.00 },
  { caseDescription: 'Orthodontic Appliance', completionTime: 24, price: 250.00 },
  { caseDescription: 'Reline', completionTime: 16, price: 120.00 },
  { caseDescription: 'Adjustment', completionTime: 4, price: 50.00 },
  { caseDescription: 'Root Canal Post', completionTime: 10, price: 90.00 },
  { caseDescription: 'Cast Post and Core', completionTime: 20, price: 150.00 },
  { caseDescription: 'Provisional Bridge', completionTime: 12, price: 140.00 },
  { caseDescription: 'Resin Splint', completionTime: 8, price: 75.00 },
  { caseDescription: 'Custom Tray', completionTime: 6, price: 60.00 },
  { caseDescription: 'Composite Restoration', completionTime: 14, price: 110.00 },
  { caseDescription: 'Ceramic Repair', completionTime: 10, price: 85.00 },
  { caseDescription: 'Bite Registration', completionTime: 2, price: 30.00 }
];

async function seedDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    let inserted = 0;

    for (const ct of CASE_TYPES) {
      const [existing] = await connection.execute(
        'SELECT caseID FROM casetype WHERE caseDescription = ? LIMIT 1',
        [ct.caseDescription]
      );
      if (existing.length === 0) {
        await connection.execute(
          'INSERT INTO casetype (caseDescription, completionTime, price) VALUES (?, ?, ?)',
          [ct.caseDescription, ct.completionTime, ct.price]
        );
        inserted++;
      }
    }

    console.log(`Seeded ${inserted} new case types (${CASE_TYPES.length} total).`);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

seedDatabase();
