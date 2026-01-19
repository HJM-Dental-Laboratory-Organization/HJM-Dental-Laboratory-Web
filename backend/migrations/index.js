/**
 * Database Migration Initialization
 * Run migrations automatically on application startup
 */

const MigrationRunner = require('./migrationRunner');

/**
 * Initialize migrations
 * Run all pending migrations and ensure database is up to date
 * 
 * @param {Object} dbConfig - Database configuration
 * @returns {Promise<boolean>} - Success status
 */
async function initializeMigrations(dbConfig) {
  console.log('\n📦 Initializing database migrations...\n');

  const runner = new MigrationRunner(dbConfig);

  try {
    await runner.connect();
    await runner.ensureMigrationsTable();

    const pending = await runner.getPendingMigrations();

    if (pending.length === 0) {
      console.log('✓ Database is up to date. No migrations needed.\n');
      await runner.disconnect();
      return true;
    }

    console.log(`Running ${pending.length} pending migration(s)...\n`);
    const success = await runner.runPendingMigrations();

    await runner.disconnect();
    return success;
  } catch (error) {
    console.error('✗ Migration initialization failed:', error.message);
    try {
      await runner.disconnect();
    } catch (disconnectError) {
      // Ignore disconnect errors
    }
    return false;
  }
}

module.exports = {
  initializeMigrations,
  MigrationRunner
};
