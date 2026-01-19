/**
 * Database Seeder - Populate MySQL with test data
 * Usage: npm run seed
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'dental_lab_db'
};

const seedData = {
  // 20 clinics
  clinics: Array.from({ length: 20 }, (_, i) => ({
    clinicName: `Clinic ${i + 1}`,
    clinicAddress: `${100 + i} Dental Street, City ${String.fromCharCode(65 + (i % 26))}`
  })),

  // 20 clients
  clients: (clinics) => Array.from({ length: 20 }, (_, i) => ({
    clinicID: (i % 20) + 1,
    clientName: `Client ${i + 1}`,
    contactInfo: `contact${i + 1}@clinic.com`
  })),

  // 20 case types
  caseTypes: [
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
  ],

  // 20 technicians
  technicians: Array.from({ length: 20 }, (_, i) => ({
    technicianName: `Technician ${i + 1}`,
    email: `tech${i + 1}@lab.com`,
    contactInfo: `555-${String(1000 + i).slice(-4)}`,
    status: Math.random() > 0.2 ? 'active' : 'inactive'
  })),

  // 30 job orders
  jobOrders: (clients, caseTypes, technicians) => {
    const statuses = ['new', 'in-progress', 'completed', 'cancelled'];
    return Array.from({ length: 30 }, (_, i) => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - Math.floor(Math.random() * 90));
      const dueDate = new Date(startDate);
      dueDate.setDate(dueDate.getDate() + Math.floor(Math.random() * 14) + 3);

      return {
        clientID: (i % 20) + 1,
        caseID: (i % 20) + 1,
        technicianID: (i % 20) + 1,
        patientName: `Patient ${i + 1}`,
        timeAdded: `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`,
        dateAdded: startDate.toISOString().split('T')[0],
        jobOrderStatus: statuses[Math.floor(Math.random() * statuses.length)],
        jobOrderDescription: `Job order for case type ${(i % 20) + 1}`,
        jobOrderQuantity: Math.floor(Math.random() * 5) + 1,
        dueDate: dueDate.toISOString().split('T')[0],
        completionDate: Math.random() > 0.4 ? dueDate.toISOString().split('T')[0] : null,
        note: `Note for job ${i + 1}`,
        remarks: Math.random() > 0.7 ? `Remarks for job ${i + 1}` : null,
        imgAttachment: null
      };
    });
  },

  // 20 job order assignments
  jobOrderAssignments: (jobOrders) => Array.from({ length: 20 }, (_, i) => ({
    jobOrderID: (i % 30) + 1,
    technicianID: (i % 20) + 1,
    assignedDate: new Date(new Date().setDate(new Date().getDate() - Math.floor(Math.random() * 30))).toISOString().split('T')[0],
    taskDescription: `Assignment ${i + 1} task`
  })),

  // 20 statement of accounts
  statementOfAccounts: (clients) => Array.from({ length: 20 }, (_, i) => ({
    clientID: (i % 20) + 1,
    paymentDate: new Date(new Date().setDate(new Date().getDate() - Math.floor(Math.random() * 60))).toISOString().split('T')[0],
    totalAmount: (Math.random() * 5000 + 500).toFixed(2)
  })),

  // 20 billing records
  billingRecords: (jobOrders) => Array.from({ length: 20 }, (_, i) => ({
    jobOrderID: (i % 30) + 1,
    totalAmount: (Math.random() * 2000 + 100).toFixed(2),
    billingDate: new Date().toISOString().split('T')[0],
    paymentDate: Math.random() > 0.4 ? new Date(new Date().setDate(new Date().getDate() - Math.floor(Math.random() * 30))).toISOString().split('T')[0] : null,
    status: ['pending', 'paid', 'cancelled'][Math.floor(Math.random() * 3)]
  })),

  // 20 payments
  payments: (billingRecords) => Array.from({ length: 20 }, (_, i) => ({
    billingID: (i % 20) + 1,
    paymentMethod: ['cash', 'card', 'online', 'check'][Math.floor(Math.random() * 4)],
    amountPaid: (Math.random() * 2000 + 100).toFixed(2),
    paymentDate: new Date(new Date().setDate(new Date().getDate() - Math.floor(Math.random() * 30))).toISOString().split('T')[0],
    referenceNumber: `REF-${Date.now()}-${i}`
  })),

  // Statement of account billing
  statementOfAccountBilling: () => Array.from({ length: 15 }, (_, i) => ({
    billingID: (i % 20) + 1,
    soaID: (i % 20) + 1
  }))
};

async function seedDatabase() {
  let connection;
  try {
    console.log('\n🌱 Starting database seeding...\n');

    connection = await mysql.createConnection(dbConfig);
    console.log('✓ Connected to MySQL database\n');

    // Disable foreign key checks temporarily
    await connection.execute('SET FOREIGN_KEY_CHECKS=0');

    // Seed Clinics
    console.log('📋 Seeding clinics...');
    for (const clinic of seedData.clinics) {
      await connection.execute(
        'INSERT INTO clinic (clinicName, clinicAddress) VALUES (?, ?)',
        [clinic.clinicName, clinic.clinicAddress]
      );
    }
    console.log(`✓ Seeded ${seedData.clinics.length} clinics\n`);

    // Seed Clients
    console.log('👥 Seeding clients...');
    const clients = seedData.clients();
    for (const client of clients) {
      await connection.execute(
        'INSERT INTO client (clinicID, clientName, contactInfo) VALUES (?, ?, ?)',
        [client.clinicID, client.clientName, client.contactInfo]
      );
    }
    console.log(`✓ Seeded ${clients.length} clients\n`);

    // Seed Case Types
    console.log('📦 Seeding case types...');
    for (const caseType of seedData.caseTypes) {
      await connection.execute(
        'INSERT INTO casetype (caseDescription, completionTime, price) VALUES (?, ?, ?)',
        [caseType.caseDescription, caseType.completionTime, caseType.price]
      );
    }
    console.log(`✓ Seeded ${seedData.caseTypes.length} case types\n`);

    // Seed Technicians
    console.log('🔧 Seeding technicians...');
    for (const tech of seedData.technicians) {
      await connection.execute(
        'INSERT INTO dentaltechnician (technicianName, email, contactInfo, status) VALUES (?, ?, ?, ?)',
        [tech.technicianName, tech.email, tech.contactInfo, tech.status]
      );
    }
    console.log(`✓ Seeded ${seedData.technicians.length} technicians\n`);

    // Seed Job Orders
    console.log('📝 Seeding job orders...');
    const jobOrders = seedData.jobOrders(clients, seedData.caseTypes, seedData.technicians);
    for (const job of jobOrders) {
      await connection.execute(
        `INSERT INTO joborder 
          (clientID, caseID, technicianID, patientName, timeAdded, dateAdded, 
           jobOrderStatus, jobOrderDescription, jobOrderQuantity, dueDate, 
           completionDate, note, remarks, imgAttachment) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [job.clientID, job.caseID, job.technicianID, job.patientName, job.timeAdded,
         job.dateAdded, job.jobOrderStatus, job.jobOrderDescription, job.jobOrderQuantity,
         job.dueDate, job.completionDate, job.note, job.remarks, job.imgAttachment]
      );
    }
    console.log(`✓ Seeded ${jobOrders.length} job orders\n`);

    // Seed Job Order Case Types
    console.log('🔗 Seeding job order case types...');
    for (let i = 0; i < jobOrders.length; i++) {
      await connection.execute(
        'INSERT INTO joborder_casetype (jobOrderID, caseID) VALUES (?, ?)',
        [(i % 30) + 1, (i % 20) + 1]
      );
    }
    console.log(`✓ Seeded ${jobOrders.length} job order case types\n`);

    // Seed Job Order Assignments
    console.log('📌 Seeding job order assignments...');
    const assignments = seedData.jobOrderAssignments(jobOrders);
    for (const assignment of assignments) {
      await connection.execute(
        'INSERT INTO joborderassignment (jobOrderID, technicianID, assignedDate, taskDescription) VALUES (?, ?, ?, ?)',
        [assignment.jobOrderID, assignment.technicianID, assignment.assignedDate, assignment.taskDescription]
      );
    }
    console.log(`✓ Seeded ${assignments.length} job order assignments\n`);

    // Seed Statement of Accounts
    console.log('📊 Seeding statement of accounts...');
    const statements = seedData.statementOfAccounts(clients);
    for (const stmt of statements) {
      await connection.execute(
        'INSERT INTO statementofaccount (clientID, paymentDate, totalAmount) VALUES (?, ?, ?)',
        [stmt.clientID, stmt.paymentDate, stmt.totalAmount]
      );
    }
    console.log(`✓ Seeded ${statements.length} statement of accounts\n`);

    // Seed Billing
    console.log('💰 Seeding billing records...');
    const billings = seedData.billingRecords(jobOrders);
    for (const billing of billings) {
      await connection.execute(
        'INSERT INTO billing (jobOrderID, totalAmount, billingDate, paymentDate, status) VALUES (?, ?, ?, ?, ?)',
        [billing.jobOrderID, billing.totalAmount, billing.billingDate, billing.paymentDate, billing.status]
      );
    }
    console.log(`✓ Seeded ${billings.length} billing records\n`);

    // Seed Payments
    console.log('💳 Seeding payments...');
    const payments = seedData.payments(billings);
    for (const payment of payments) {
      await connection.execute(
        'INSERT INTO payment (billingID, paymentMethod, amountPaid, paymentDate, referenceNumber) VALUES (?, ?, ?, ?, ?)',
        [payment.billingID, payment.paymentMethod, payment.amountPaid, payment.paymentDate, payment.referenceNumber]
      );
    }
    console.log(`✓ Seeded ${payments.length} payments\n`);

    // Seed Statement of Account Billing
    console.log('🔗 Seeding statement of account billing...');
    const soaBillings = seedData.statementOfAccountBilling();
    for (const soa of soaBillings) {
      await connection.execute(
        'INSERT INTO statementofaccount_billing (billingID, soaID) VALUES (?, ?)',
        [soa.billingID, soa.soaID]
      );
    }
    console.log(`✓ Seeded ${soaBillings.length} statement of account billings\n`);

    // Re-enable foreign key checks
    await connection.execute('SET FOREIGN_KEY_CHECKS=1');

    console.log('✅ Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - Clinics: ${seedData.clinics.length}`);
    console.log(`   - Clients: ${clients.length}`);
    console.log(`   - Case Types: ${seedData.caseTypes.length}`);
    console.log(`   - Technicians: ${seedData.technicians.length}`);
    console.log(`   - Job Orders: ${jobOrders.length}`);
    console.log(`   - Job Order Assignments: ${assignments.length}`);
    console.log(`   - Statement of Accounts: ${statements.length}`);
    console.log(`   - Billing Records: ${billings.length}`);
    console.log(`   - Payments: ${payments.length}`);
    console.log(`   - SOA Billings: ${soaBillings.length}\n`);

  } catch (error) {
    console.error('\n❌ Seeding failed:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

seedDatabase();
