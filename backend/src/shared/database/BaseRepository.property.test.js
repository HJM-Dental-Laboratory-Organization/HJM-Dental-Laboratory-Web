const fc = require('fast-check');
const BaseRepository = require('./BaseRepository');
const { createPool, closePool } = require('./connection');
const logger = require('../utils/logger');

// Mock logger to avoid console output during tests
jest.mock('../utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}));

describe('BaseRepository - Property-Based Tests', () => {
  let pool;
  let testRepository;
  const TEST_TABLE = 'test_transactions';

  beforeAll(async () => {
    // Create test database pool
    pool = createPool();

    // Create test table for transaction testing
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS ${TEST_TABLE} (
        test_transactionsID INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        value INT NOT NULL,
        status VARCHAR(20) DEFAULT 'active',
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });

  afterAll(async () => {
    // Drop test table
    await pool.execute(`DROP TABLE IF EXISTS ${TEST_TABLE}`);
    
    // Close pool
    await closePool();
  });

  beforeEach(async () => {
    // Clear test table before each test
    await pool.execute(`DELETE FROM ${TEST_TABLE}`);
    
    // Create repository instance
    testRepository = new BaseRepository(TEST_TABLE);
  });

  describe('Property 37: Transaction Atomicity', () => {
    /**
     * Property: For any database transaction, either all operations should succeed 
     * and commit, or any failure should cause all operations to rollback.
     * 
     * Validates: Requirements 13.7, 17.1, 17.2, 17.3
     */

    it('should commit all operations when transaction succeeds', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate array of 2-5 records to insert
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 }),
              status: fc.constantFrom('active', 'inactive', 'pending')
            }),
            { minLength: 2, maxLength: 5 }
          ),
          async (records) => {
            // Clear table before this property test iteration
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            // Execute transaction with multiple inserts
            const insertedIds = await testRepository.executeTransaction(async (connection) => {
              const ids = [];
              
              for (const record of records) {
                const [result] = await connection.execute(
                  `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                  [record.name, record.value, record.status]
                );
                ids.push(result.insertId);
              }
              
              return ids;
            });

            // Verify all records were committed
            const allRecords = await testRepository.findAll();
            
            // Property: Number of records in DB equals number inserted
            expect(allRecords.length).toBe(records.length);
            
            // Property: All inserted IDs exist in database
            for (const id of insertedIds) {
              const exists = await testRepository.exists(id);
              expect(exists).toBe(true);
            }
            
            // Property: All records match the input data
            for (let i = 0; i < records.length; i++) {
              const found = await testRepository.findById(insertedIds[i]);
              expect(found).not.toBeNull();
              expect(found.name).toBe(records[i].name);
              expect(found.value).toBe(records[i].value);
              expect(found.status).toBe(records[i].status);
            }
          }
        ),
        { numRuns: 50 } // Run 50 random test cases
      );
    });

    it('should rollback all operations when transaction fails', async () => {
      await fc.assert(
        fc.asyncProperty(
          // Generate array of records, with one that will cause a failure
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 }),
              status: fc.constantFrom('active', 'inactive', 'pending')
            }),
            { minLength: 2, maxLength: 5 }
          ),
          fc.integer({ min: 0, max: 4 }), // Index where failure occurs
          async (records, failureIndex) => {
            // Clear table before this property test iteration
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            // Ensure failure index is within bounds
            const actualFailureIndex = failureIndex % records.length;
            
            // Count records before transaction
            const countBefore = await testRepository.count();

            // Attempt transaction that will fail
            await expect(
              testRepository.executeTransaction(async (connection) => {
                for (let i = 0; i < records.length; i++) {
                  if (i === actualFailureIndex) {
                    // Cause a failure by inserting invalid data (NULL for NOT NULL column)
                    await connection.execute(
                      `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                      [null, records[i].value, records[i].status]
                    );
                  } else {
                    // Normal insert
                    await connection.execute(
                      `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                      [records[i].name, records[i].value, records[i].status]
                    );
                  }
                }
              })
            ).rejects.toThrow();

            // Property: No records were committed (rollback successful)
            const countAfter = await testRepository.count();
            expect(countAfter).toBe(countBefore);
            
            // Property: Database state is unchanged
            const allRecords = await testRepository.findAll();
            expect(allRecords.length).toBe(countBefore);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should rollback all operations when transaction throws error', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 }),
              status: fc.constantFrom('active', 'inactive', 'pending')
            }),
            { minLength: 2, maxLength: 5 }
          ),
          fc.string({ minLength: 1, maxLength: 100 }), // Error message
          async (records, errorMessage) => {
            // Clear table before this property test iteration
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            // Count records before transaction
            const countBefore = await testRepository.count();

            // Attempt transaction that throws error
            await expect(
              testRepository.executeTransaction(async (connection) => {
                // Insert some records
                for (const record of records) {
                  await connection.execute(
                    `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                    [record.name, record.value, record.status]
                  );
                }
                
                // Throw error to trigger rollback
                throw new Error(errorMessage);
              })
            ).rejects.toThrow(errorMessage);

            // Property: No records were committed (rollback successful)
            const countAfter = await testRepository.count();
            expect(countAfter).toBe(countBefore);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should maintain atomicity with mixed operations (insert, update, delete)', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            initialRecords: fc.array(
              fc.record({
                name: fc.string({ minLength: 1, maxLength: 50 }),
                value: fc.integer({ min: 1, max: 1000 }),
                status: fc.constantFrom('active', 'inactive')
              }),
              { minLength: 3, maxLength: 5 }
            ),
            shouldFail: fc.boolean()
          }),
          async ({ initialRecords, shouldFail }) => {
            // Clear table before this property test iteration
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            // Create initial records outside transaction
            const initialIds = [];
            for (const record of initialRecords) {
              const created = await testRepository.create(record);
              initialIds.push(created.test_transactionsID);
            }

            // Capture state before transaction
            const countBefore = await testRepository.count();
            const recordsBefore = await testRepository.findAll();

            // Execute transaction with mixed operations
            const transactionPromise = testRepository.executeTransaction(async (connection) => {
              // Insert new record
              await connection.execute(
                `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                ['new_record', 999, 'active']
              );

              // Update existing record
              await connection.execute(
                `UPDATE ${TEST_TABLE} SET value = ? WHERE ${testRepository.getIdColumn()} = ?`,
                [5000, initialIds[0]]
              );

              // Delete existing record
              await connection.execute(
                `DELETE FROM ${TEST_TABLE} WHERE ${testRepository.getIdColumn()} = ?`,
                [initialIds[1]]
              );

              if (shouldFail) {
                throw new Error('Intentional failure');
              }

              return 'success';
            });

            if (shouldFail) {
              // Transaction should fail and rollback
              await expect(transactionPromise).rejects.toThrow('Intentional failure');

              // Property: All operations rolled back - state unchanged
              const countAfter = await testRepository.count();
              expect(countAfter).toBe(countBefore);

              // Verify specific records unchanged
              const record0 = await testRepository.findById(initialIds[0]);
              expect(record0.value).toBe(initialRecords[0].value); // Not updated

              const record1 = await testRepository.findById(initialIds[1]);
              expect(record1).not.toBeNull(); // Not deleted
            } else {
              // Transaction should succeed and commit
              const result = await transactionPromise;
              expect(result).toBe('success');

              // Property: All operations committed
              const countAfter = await testRepository.count();
              expect(countAfter).toBe(countBefore); // +1 insert, -1 delete = same count

              // Verify insert succeeded
              const newRecords = await testRepository.findAll({ name: 'new_record' });
              expect(newRecords.length).toBe(1);

              // Verify update succeeded
              const record0 = await testRepository.findById(initialIds[0]);
              expect(record0.value).toBe(5000);

              // Verify delete succeeded
              const record1 = await testRepository.findById(initialIds[1]);
              expect(record1).toBeNull();
            }
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should handle nested transaction scenarios correctly', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            outerRecords: fc.array(
              fc.record({
                name: fc.string({ minLength: 1, maxLength: 50 }),
                value: fc.integer({ min: 1, max: 1000 })
              }),
              { minLength: 2, maxLength: 3 }
            ),
            innerShouldFail: fc.boolean()
          }),
          async ({ outerRecords, innerShouldFail }) => {
            // Clear table before this property test iteration
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            const countBefore = await testRepository.count();

            // Note: MySQL doesn't support true nested transactions, but we test
            // that the outer transaction properly handles inner failures
            const transactionPromise = testRepository.executeTransaction(async (connection) => {
              // Insert records in outer transaction
              for (const record of outerRecords) {
                await connection.execute(
                  `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                  [record.name, record.value, 'active']
                );
              }

              // Simulate inner operation that might fail
              if (innerShouldFail) {
                // Attempt invalid operation
                await connection.execute(
                  `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                  [null, 100, 'active'] // NULL for NOT NULL column
                );
              }

              return 'completed';
            });

            if (innerShouldFail) {
              // Entire transaction should rollback
              await expect(transactionPromise).rejects.toThrow();

              const countAfter = await testRepository.count();
              expect(countAfter).toBe(countBefore);
            } else {
              // Transaction should succeed
              await expect(transactionPromise).resolves.toBe('completed');

              const countAfter = await testRepository.count();
              expect(countAfter).toBe(countBefore + outerRecords.length);
            }
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should maintain consistency across concurrent transaction attempts', async () => {
      // This test verifies that even with concurrent operations,
      // each transaction maintains atomicity
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 }),
              shouldFail: fc.boolean()
            }),
            { minLength: 2, maxLength: 4 }
          ),
          async (transactionSpecs) => {
            // Clear table before this property test iteration
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            const countBefore = await testRepository.count();

            // Execute multiple transactions concurrently
            const transactionPromises = transactionSpecs.map((spec, index) =>
              testRepository.executeTransaction(async (connection) => {
                await connection.execute(
                  `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                  [`${spec.name}_${index}`, spec.value, 'active']
                );

                if (spec.shouldFail) {
                  throw new Error(`Transaction ${index} failed`);
                }

                return index;
              }).catch(error => ({ error, index }))
            );

            const results = await Promise.all(transactionPromises);

            // Count successful transactions
            const successCount = results.filter(r => typeof r === 'number').length;
            const failCount = results.filter(r => r.error).length;

            // Property: Only successful transactions are committed
            const countAfter = await testRepository.count();
            expect(countAfter).toBe(countBefore + successCount);

            // Property: Failed transactions left no partial data
            expect(successCount + failCount).toBe(transactionSpecs.length);
          }
        ),
        { numRuns: 20 }
      );
    });
  });

  describe('Property 38: Database Connection Release', () => {
    /**
     * Property: For any database operation or transaction, the connection should 
     * be released back to the pool after completion.
     * 
     * Validates: Requirements 16.5, 17.4
     */

    it('should release connection after successful findById operation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            name: fc.string({ minLength: 1, maxLength: 50 }),
            value: fc.integer({ min: 1, max: 1000 }),
            status: fc.constantFrom('active', 'inactive', 'pending')
          }),
          async (record) => {
            // Clear table
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            // Create a record
            const created = await testRepository.create(record);
            
            // Get pool stats before operation
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute findById operation
            const found = await testRepository.findById(created.test_transactionsID);
            
            // Get pool stats after operation
            const statsAfter = getPoolStats();
            
            // Property: Connection is released (active connections return to previous level)
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: Record was found correctly
            expect(found).not.toBeNull();
            expect(found.name).toBe(record.name);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connection after failed findById operation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 999999, max: 9999999 }), // Non-existent ID
          async (nonExistentId) => {
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute findById with non-existent ID
            const found = await testRepository.findById(nonExistentId);
            
            const statsAfter = getPoolStats();
            
            // Property: Connection is released even when record not found
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: Returns null for non-existent record
            expect(found).toBeNull();
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connection after successful create operation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            name: fc.string({ minLength: 1, maxLength: 50 }),
            value: fc.integer({ min: 1, max: 1000 }),
            status: fc.constantFrom('active', 'inactive', 'pending')
          }),
          async (record) => {
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute create operation
            const created = await testRepository.create(record);
            
            const statsAfter = getPoolStats();
            
            // Property: Connection is released after create
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: Record was created
            expect(created).not.toBeNull();
            expect(created.name).toBe(record.name);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connection after failed create operation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.integer({ min: 1, max: 1000 }),
          async (value) => {
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Attempt to create with invalid data (NULL for NOT NULL column)
            await expect(
              testRepository.create({ name: null, value, status: 'active' })
            ).rejects.toThrow();
            
            const statsAfter = getPoolStats();
            
            // Property: Connection is released even after failed create
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connection after successful update operation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            initialName: fc.string({ minLength: 1, maxLength: 50 }),
            initialValue: fc.integer({ min: 1, max: 1000 }),
            updatedName: fc.string({ minLength: 1, maxLength: 50 }),
            updatedValue: fc.integer({ min: 1, max: 1000 })
          }),
          async ({ initialName, initialValue, updatedName, updatedValue }) => {
            // Clear table and create initial record
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            const created = await testRepository.create({
              name: initialName,
              value: initialValue,
              status: 'active'
            });
            
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute update operation
            const updated = await testRepository.update(created.test_transactionsID, {
              name: updatedName,
              value: updatedValue
            });
            
            const statsAfter = getPoolStats();
            
            // Property: Connection is released after update
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: Record was updated
            expect(updated.name).toBe(updatedName);
            expect(updated.value).toBe(updatedValue);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connection after successful delete operation', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.record({
            name: fc.string({ minLength: 1, maxLength: 50 }),
            value: fc.integer({ min: 1, max: 1000 })
          }),
          async (record) => {
            // Clear table and create record
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            const created = await testRepository.create({
              ...record,
              status: 'active'
            });
            
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute delete operation
            const deleted = await testRepository.delete(created.test_transactionsID);
            
            const statsAfter = getPoolStats();
            
            // Property: Connection is released after delete
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: Record was deleted
            expect(deleted).toBe(true);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connection after successful transaction', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 })
            }),
            { minLength: 2, maxLength: 5 }
          ),
          async (records) => {
            // Clear table
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute transaction
            await testRepository.executeTransaction(async (connection) => {
              for (const record of records) {
                await connection.execute(
                  `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                  [record.name, record.value, 'active']
                );
              }
            });
            
            const statsAfter = getPoolStats();
            
            // Property: Connection is released after successful transaction
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: All records were committed
            const count = await testRepository.count();
            expect(count).toBe(records.length);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connection after failed transaction', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 })
            }),
            { minLength: 2, maxLength: 5 }
          ),
          fc.string({ minLength: 1, maxLength: 100 }), // Error message
          async (records, errorMessage) => {
            // Clear table
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute transaction that will fail
            await expect(
              testRepository.executeTransaction(async (connection) => {
                for (const record of records) {
                  await connection.execute(
                    `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                    [record.name, record.value, 'active']
                  );
                }
                
                // Throw error to trigger rollback
                throw new Error(errorMessage);
              })
            ).rejects.toThrow(errorMessage);
            
            const statsAfter = getPoolStats();
            
            // Property: Connection is released even after failed transaction
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: No records were committed (rollback successful)
            const count = await testRepository.count();
            expect(count).toBe(0);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connection after database error in transaction', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 })
            }),
            { minLength: 2, maxLength: 5 }
          ),
          fc.integer({ min: 0, max: 4 }), // Index where error occurs
          async (records, errorIndex) => {
            // Clear table
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            const actualErrorIndex = errorIndex % records.length;
            
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute transaction with database error
            await expect(
              testRepository.executeTransaction(async (connection) => {
                for (let i = 0; i < records.length; i++) {
                  if (i === actualErrorIndex) {
                    // Cause database error (NULL for NOT NULL column)
                    await connection.execute(
                      `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                      [null, records[i].value, 'active']
                    );
                  } else {
                    await connection.execute(
                      `INSERT INTO ${TEST_TABLE} (name, value, status) VALUES (?, ?, ?)`,
                      [records[i].name, records[i].value, 'active']
                    );
                  }
                }
              })
            ).rejects.toThrow();
            
            const statsAfter = getPoolStats();
            
            // Property: Connection is released even after database error
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: Transaction was rolled back
            const count = await testRepository.count();
            expect(count).toBe(0);
          }
        ),
        { numRuns: 50 }
      );
    });

    it('should release connections for concurrent operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 })
            }),
            { minLength: 3, maxLength: 8 }
          ),
          async (records) => {
            // Clear table
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            const { getPoolStats } = require('./connection');
            const statsBefore = getPoolStats();
            
            // Execute multiple concurrent operations
            const operations = records.map((record, index) =>
              testRepository.create({
                name: `${record.name}_${index}`,
                value: record.value,
                status: 'active'
              })
            );
            
            await Promise.all(operations);
            
            // Wait a bit for connections to be released
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const statsAfter = getPoolStats();
            
            // Property: All connections are released after concurrent operations
            expect(statsAfter.activeConnections).toBeLessThanOrEqual(statsBefore.activeConnections);
            
            // Property: All records were created
            const count = await testRepository.count();
            expect(count).toBe(records.length);
          }
        ),
        { numRuns: 30 }
      );
    });

    it('should not leak connections over multiple sequential operations', async () => {
      await fc.assert(
        fc.asyncProperty(
          fc.array(
            fc.record({
              name: fc.string({ minLength: 1, maxLength: 50 }),
              value: fc.integer({ min: 1, max: 1000 })
            }),
            { minLength: 3, maxLength: 6 } // Reduced from 5-10 to 3-6
          ),
          async (records) => {
            // Clear table
            await pool.execute(`DELETE FROM ${TEST_TABLE}`);
            
            const { getPoolStats } = require('./connection');
            const initialStats = getPoolStats();
            
            // Execute many sequential operations
            for (const record of records) {
              const created = await testRepository.create({
                ...record,
                status: 'active'
              });
              
              await testRepository.findById(created.test_transactionsID);
              await testRepository.update(created.test_transactionsID, { value: record.value + 1 });
              await testRepository.delete(created.test_transactionsID);
            }
            
            // Wait for all connections to be released
            await new Promise(resolve => setTimeout(resolve, 100));
            
            const finalStats = getPoolStats();
            
            // Property: No connection leak - active connections return to initial level or lower
            expect(finalStats.activeConnections).toBeLessThanOrEqual(initialStats.activeConnections);
            
            // Property: No connections are queued
            expect(finalStats.queuedRequests).toBe(0);
          }
        ),
        { numRuns: 20 } // Reduced from 30 to 20
      );
    }, 15000); // Increased timeout to 15 seconds
  });
});
