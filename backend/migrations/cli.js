#!/usr/bin/env node

/**
 * Migration CLI Tool
 * Usage:
 *   npm run migrate              - Run all pending migrations
 *   npm run migrate:status       - Show migration status
 *   npm run migrate:reset        - Reset database (destructive!)
 *   npm run migrate:create <name> - Create new migration file
 */

const MigrationRunner = require('./migrationRunner');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'dental_lab_db'
};

const args = process.argv.slice(2);
const command = args[0] || 'run';

async function main() {
  const runner = new MigrationRunner(dbConfig);

  try {
    await runner.connect();
    await runner.ensureMigrationsTable();

    switch (command) {
      case 'run':
      case 'up':
        await runner.runPendingMigrations();
        break;

      case 'down':
      case 'rollback':
        await runner.rollbackMigration();
        break;

      case 'status':
        await runner.getStatus();
        break;

      case 'reset':
        const confirmation = args[1];
        if (confirmation === '--confirm') {
          await runner.performReset();
        } else {
          console.log('\n⚠️  WARNING: This is destructive and will delete all data!');
          console.log('Run with: npm run migrate:reset -- --confirm\n');
        }
        break;

      case 'create':
        const migrationName = args[1];
        if (!migrationName) {
          console.error('✗ Migration name required');
          console.error('Usage: npm run migrate:create -- <migration-name>');
          process.exit(1);
        }
        createMigration(migrationName);
        break;

      default:
        console.error(`✗ Unknown command: ${command}`);
        console.error('\nAvailable commands:');
        console.error('  run/up            - Run pending migrations');
        console.error('  down/rollback     - Rollback last migration');
        console.error('  status            - Show migration status');
        console.error('  reset             - Reset database');
        console.error('  create <name>     - Create new migration');
        process.exit(1);
    }

    await runner.disconnect();
  } catch (error) {
    console.error('\n✗ Fatal error:', error.message);
    process.exit(1);
  }
}

/**
 * Create new migration file with timestamp
 */
function createMigration(name) {
  const migrationsPath = path.join(__dirname, 'migrations');
  
  if (!fs.existsSync(migrationsPath)) {
    fs.mkdirSync(migrationsPath, { recursive: true });
  }

  // Get highest migration number
  const files = fs.readdirSync(migrationsPath)
    .filter(f => f.endsWith('.sql'))
    .map(f => parseInt(f.split('_')[0]))
    .sort((a, b) => b - a);

  const nextNumber = (files[0] || 0) + 1;
  const paddedNumber = String(nextNumber).padStart(3, '0');
  const filename = `${paddedNumber}_${name}.sql`;
  const filepath = path.join(migrationsPath, filename);

  const template = `-- Migration: ${filename}
-- Description: ${name}
-- Created: ${new Date().toISOString().split('T')[0]}

-- TODO: Add your migration SQL here
-- Example:
-- ALTER TABLE users ADD COLUMN status VARCHAR(50) DEFAULT 'active';
-- CREATE INDEX idx_status ON users(status);
`;

  fs.writeFileSync(filepath, template);
  console.log(`✓ Migration created: ${filename}`);
  console.log(`  Path: ${filepath}`);
  console.log('\nEdit the file and add your SQL statements.');
}

main();
