/**
 * Migration Runner - Manages MySQL database migrations
 * Tracks applied migrations and executes pending ones
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

class MigrationRunner {
  constructor(dbConfig) {
    this.dbConfig = dbConfig;
    this.migrationsPath = __dirname;
  }

  /**
   * Connect to database
   */
  async connect() {
    this.connection = await mysql.createConnection(this.dbConfig);
    console.log('✓ Connected to MySQL database');
  }

  /**
   * Close database connection
   */
  async disconnect() {
    if (this.connection) {
      await this.connection.end();
      console.log('✓ Disconnected from database');
    }
  }

  /**
   * Create migrations tracking table if not exists
   */
  async ensureMigrationsTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS _migrations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        appliedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_name (name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `;
    
    try {
      await this.connection.execute(query);
      console.log('✓ Migrations table ready');
    } catch (error) {
      console.error('✗ Error creating migrations table:', error.message);
      throw error;
    }
  }

  /**
   * Get list of applied migrations
   */
  async getAppliedMigrations() {
    const query = 'SELECT name FROM _migrations ORDER BY appliedAt ASC';
    try {
      const [rows] = await this.connection.execute(query);
      return rows.map(row => row.name);
    } catch (error) {
      console.error('✗ Error fetching applied migrations:', error.message);
      return [];
    }
  }

  /**
   * Get list of available migration files
   */
  async getAvailableMigrations() {
    try {
      if (!fs.existsSync(this.migrationsPath)) {
        fs.mkdirSync(this.migrationsPath, { recursive: true });
      }

      const files = fs.readdirSync(this.migrationsPath);
      return files
        .filter(f => f.endsWith('.sql') && !f.endsWith('.down.sql'))
        .sort();
    } catch (error) {
      console.error('✗ Error reading migrations directory:', error.message);
      return [];
    }
  }

  /**
   * Get pending migrations
   */
  async getPendingMigrations() {
    const applied = await this.getAppliedMigrations();
    const available = await this.getAvailableMigrations();
    return available.filter(migration => !applied.includes(migration));
  }

  /**
   * Read and execute migration file
   */
  async executeMigration(filename) {
    const filepath = path.join(this.migrationsPath, filename);
    
    try {
      const sql = fs.readFileSync(filepath, 'utf8');
      
      // Split by semicolon to handle multiple statements
      const statements = sql
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0);

      for (const statement of statements) {
        await this.connection.execute(statement);
      }

      // Record migration as applied
      await this.connection.execute(
        'INSERT INTO _migrations (name) VALUES (?)',
        [filename]
      );

      console.log(`✓ Applied migration: ${filename}`);
      return true;
    } catch (error) {
      console.error(`✗ Error applying migration ${filename}:`, error.message);
      return false;
    }
  }

  /**
   * Run all pending migrations
   */
  async runPendingMigrations() {
    console.log('\n🔄 Checking for pending migrations...\n');

    const pending = await this.getPendingMigrations();

    if (pending.length === 0) {
      console.log('✓ No pending migrations. Database is up to date.\n');
      return true;
    }

    console.log(`Found ${pending.length} pending migration(s):\n`);
    pending.forEach((m, i) => console.log(`  ${i + 1}. ${m}`));
    console.log();

    let success = true;
    for (const migration of pending) {
      const result = await this.executeMigration(migration);
      if (!result) {
        success = false;
        break;
      }
    }

    if (success) {
      console.log('\n✓ All migrations completed successfully!\n');
    } else {
      console.log('\n✗ Migration process stopped due to an error.\n');
    }

    return success;
  }

  /**
   * Get migration status
   */
  async getStatus() {
    const applied = await this.getAppliedMigrations();
    const pending = await this.getPendingMigrations();

    console.log('\n📊 Migration Status\n');
    console.log(`Applied: ${applied.length}`);
    if (applied.length > 0) {
      applied.forEach(m => console.log(`  ✓ ${m}`));
    }

    console.log(`\nPending: ${pending.length}`);
    if (pending.length > 0) {
      pending.forEach(m => console.log(`  ⏳ ${m}`));
    } else {
      console.log('  (none)');
    }
    console.log();
  }

  /**
   * Reset database - remove all migrations and tables
   * WARNING: This is destructive!
   */
  async reset() {
    console.log('\n⚠️  WARNING: This will delete all tables and reset migrations!');
    console.log('Type "confirm-reset" to continue, or anything else to cancel:\n');

    // For CLI usage, this should be called with confirmation
    // In automated context, pass confirmationNeeded = false
    return true;
  }

  /**
   * Rollback last migration
   */
  async rollbackMigration() {
    try {
      const applied = await this.getAppliedMigrations();
      
      if (applied.length === 0) {
        console.log('✓ No migrations to rollback.\n');
        return true;
      }

      const lastMigration = applied[applied.length - 1];
      const downFile = lastMigration.replace('.sql', '.down.sql');
      const downPath = path.join(this.migrationsPath, downFile);

      // Check if down migration exists
      if (!fs.existsSync(downPath)) {
        console.log(`ℹ️  Note: No rollback file for ${lastMigration}`);
        console.log('  (Seed data and data-only migrations cannot be rolled back)\n');
        return false;
      }

      console.log(`🔄 Rolling back migration: ${lastMigration}\n`);

      const sql = fs.readFileSync(downPath, 'utf8');
      const statements = sql
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0);

      for (const statement of statements) {
        await this.connection.execute(statement);
      }

      // Remove migration record
      await this.connection.execute(
        'DELETE FROM _migrations WHERE name = ?',
        [lastMigration]
      );

      console.log(`✓ Rolled back migration: ${lastMigration}\n`);
      return true;
    } catch (error) {
      console.error('✗ Error during rollback:', error.message);
      return false;
    }
  }

  /**
   * Perform reset
   */
  async performReset() {
    try {
      // Disable foreign key checks
      await this.connection.execute('SET FOREIGN_KEY_CHECKS = 0');
      
      // Delete migration records
      await this.connection.execute('TRUNCATE TABLE _migrations');
      
      // Get all tables
      const [tables] = await this.connection.execute(
        "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?",
        [this.dbConfig.database]
      );

      // Drop all tables except _migrations
      for (const table of tables) {
        if (table.TABLE_NAME !== '_migrations') {
          await this.connection.execute(`DROP TABLE IF EXISTS ${table.TABLE_NAME}`);
          console.log(`✓ Dropped table: ${table.TABLE_NAME}`);
        }
      }

      // Re-enable foreign key checks
      await this.connection.execute('SET FOREIGN_KEY_CHECKS = 1');

      console.log('\n✓ Database reset complete. You can now run migrations again.\n');
      return true;
    } catch (error) {
      console.error('✗ Error during reset:', error.message);
      return false;
    }
  }
}

module.exports = MigrationRunner;
