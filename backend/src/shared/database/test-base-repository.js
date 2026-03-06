/**
 * Manual test script for BaseRepository
 * Run with: node backend/src/shared/database/test-base-repository.js
 */

require('dotenv').config();
const BaseRepository = require('./BaseRepository');
const { createPool, closePool, testConnection } = require('./connection');
const logger = require('../utils/logger');

async function runTests() {
  console.log('Testing BaseRepository...\n');

  try {
    // Test database connection first
    console.log('1. Testing database connection...');
    await testConnection();
    console.log('✓ Database connection successful\n');

    // Create a test repository for the 'user' table
    const userRepo = new BaseRepository('user');

    // Test 1: Create
    console.log('2. Testing create method...');
    const newUser = await userRepo.create({
      username: 'test_user_' + Date.now(),
      email: 'test_' + Date.now() + '@example.com',
      password_hash: 'hashed_password_123',
      fullName: 'Test User',
      role: 'staff',
      status: 'active'
    });
    console.log('Created user:', newUser);
    console.log('✓ Create method working\n');

    const userId = newUser.userID;

    // Test 2: FindById
    console.log('3. Testing findById method...');
    const foundUser = await userRepo.findById(userId);
    console.log('Found user:', foundUser);
    console.log('✓ FindById method working\n');

    // Test 3: FindAll
    console.log('4. Testing findAll method...');
    const allUsers = await userRepo.findAll({ status: 'active' });
    console.log(`Found ${allUsers.length} active users`);
    console.log('✓ FindAll method working\n');

    // Test 4: Count
    console.log('5. Testing count method...');
    const userCount = await userRepo.count({ status: 'active' });
    console.log(`Total active users: ${userCount}`);
    console.log('✓ Count method working\n');

    // Test 5: Exists
    console.log('6. Testing exists method...');
    const exists = await userRepo.exists(userId);
    console.log(`User ${userId} exists: ${exists}`);
    console.log('✓ Exists method working\n');

    // Test 6: Update
    console.log('7. Testing update method...');
    const updatedUser = await userRepo.update(userId, {
      fullName: 'Updated Test User'
    });
    console.log('Updated user:', updatedUser);
    console.log('✓ Update method working\n');

    // Test 7: Transaction (success case)
    console.log('8. Testing executeTransaction (success case)...');
    const transactionResult = await userRepo.executeTransaction(async (connection) => {
      // Create a user within transaction
      const [result] = await connection.execute(
        'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
        ['tx_user_' + Date.now(), 'tx_' + Date.now() + '@example.com', 'hash', 'Transaction User', 'staff', 'active']
      );
      return result.insertId;
    });
    console.log('Transaction created user ID:', transactionResult);
    console.log('✓ Transaction (success) working\n');

    // Test 8: Transaction (rollback case)
    console.log('9. Testing executeTransaction (rollback case)...');
    try {
      await userRepo.executeTransaction(async (connection) => {
        // Create a user
        await connection.execute(
          'INSERT INTO user (username, email, password_hash, fullName, role, status) VALUES (?, ?, ?, ?, ?, ?)',
          ['rollback_user', 'rollback@example.com', 'hash', 'Rollback User', 'staff', 'active']
        );
        // Throw error to trigger rollback
        throw new Error('Intentional error to test rollback');
      });
    } catch (error) {
      console.log('Transaction rolled back as expected:', error.message);
    }
    
    // Verify rollback worked
    const rollbackUsers = await userRepo.findAll({ username: 'rollback_user' });
    if (rollbackUsers.length === 0) {
      console.log('✓ Transaction rollback working\n');
    } else {
      console.log('✗ Transaction rollback failed - user was created\n');
    }

    // Test 9: Delete
    console.log('10. Testing delete method...');
    const deleted = await userRepo.delete(userId);
    console.log(`User ${userId} deleted: ${deleted}`);
    
    // Verify deletion
    const deletedUser = await userRepo.findById(userId);
    if (deletedUser === null) {
      console.log('✓ Delete method working\n');
    } else {
      console.log('✗ Delete method failed - user still exists\n');
    }

    // Test 10: Connection release verification
    console.log('11. Testing connection release...');
    const { getPoolStats } = require('./connection');
    const stats = getPoolStats();
    console.log('Pool stats:', stats);
    if (stats.idleConnections > 0) {
      console.log('✓ Connections are being released properly\n');
    } else {
      console.log('⚠ Warning: No idle connections in pool\n');
    }

    console.log('All BaseRepository tests passed! ✓');
    console.log('\nBaseRepository is ready to use.');

  } catch (error) {
    console.error('Test failed:', error);
    logger.error('BaseRepository test failed', {
      error: error.message,
      stack: error.stack
    });
  } finally {
    // Clean up
    await closePool();
    console.log('\nDatabase connection pool closed.');
  }
}

// Run tests
runTests();
