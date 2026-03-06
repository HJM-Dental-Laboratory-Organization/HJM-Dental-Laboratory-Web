#!/usr/bin/env node

/**
 * Test script for database connection
 * Run with: node backend/src/shared/database/test-connection.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../../../backend/.env') });
const { testConnection, getPoolStats, logPoolStats, closePool } = require('./connection');
const logger = require('../utils/logger');

async function main() {
  try {
    logger.info('Testing database connection...');
    
    // Test connection with retry
    const success = await testConnection();
    
    if (success) {
      logger.info('✓ Database connection successful');
      
      // Log pool statistics
      logPoolStats();
      
      // Get detailed stats
      const stats = getPoolStats();
      logger.info('Pool details:', stats);
    } else {
      logger.error('✗ Database connection failed');
      process.exit(1);
    }
    
  } catch (error) {
    logger.error('Database connection test failed:', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  } finally {
    // Close pool
    await closePool();
    logger.info('Connection pool closed');
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

module.exports = main;
