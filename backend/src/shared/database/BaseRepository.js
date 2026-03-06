const { getPool } = require('./connection');
const logger = require('../utils/logger');

/**
 * Base repository class providing common database operations
 * All feature repositories should extend this class
 */
class BaseRepository {
  /**
   * @param {string} tableName - Name of the database table
   */
  constructor(tableName) {
    this.tableName = tableName;
    this.pool = getPool();
  }

  /**
   * Find record by ID
   * @param {number} id - Record ID
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        `SELECT * FROM ${this.tableName} WHERE ${this.getIdColumn()} = ?`,
        [id]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      logger.error('Error in findById', {
        table: this.tableName,
        id,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Find all records with optional filters
   * @param {Object} filters - Query filters (key-value pairs)
   * @param {Object} options - Query options (limit, offset, orderBy)
   * @returns {Promise<Array>}
   */
  async findAll(filters = {}, options = {}) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      // Build WHERE clause
      const whereConditions = [];
      const params = [];
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          whereConditions.push(`${key} = ?`);
          params.push(value);
        }
      });

      let sql = `SELECT * FROM ${this.tableName}`;
      
      if (whereConditions.length > 0) {
        sql += ` WHERE ${whereConditions.join(' AND ')}`;
      }

      // Add ordering
      if (options.orderBy) {
        sql += ` ORDER BY ${options.orderBy}`;
      }

      // Add pagination (LIMIT and OFFSET cannot be parameterized in MySQL)
      if (options.limit) {
        const limit = parseInt(options.limit, 10);
        sql += ` LIMIT ${limit}`;
        
        if (options.offset) {
          const offset = parseInt(options.offset, 10);
          sql += ` OFFSET ${offset}`;
        }
      }

      const [rows] = await connection.execute(sql, params);
      return rows;
    } catch (error) {
      logger.error('Error in findAll', {
        table: this.tableName,
        filters,
        options,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Create new record
   * @param {Object} data - Record data
   * @returns {Promise<Object>}
   */
  async create(data) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      const columns = Object.keys(data);
      const values = Object.values(data);
      const placeholders = columns.map(() => '?').join(', ');

      const sql = `INSERT INTO ${this.tableName} (${columns.join(', ')}) VALUES (${placeholders})`;
      
      const [result] = await connection.execute(sql, values);
      
      // Fetch and return the created record
      const idColumn = this.getIdColumn();
      return await this.findById(result.insertId);
    } catch (error) {
      logger.error('Error in create', {
        table: this.tableName,
        data,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Update existing record
   * @param {number} id - Record ID
   * @param {Object} data - Updated data
   * @returns {Promise<Object>}
   */
  async update(id, data) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      const columns = Object.keys(data);
      const values = Object.values(data);
      const setClause = columns.map(col => `${col} = ?`).join(', ');

      const sql = `UPDATE ${this.tableName} SET ${setClause} WHERE ${this.getIdColumn()} = ?`;
      
      await connection.execute(sql, [...values, id]);
      
      // Fetch and return the updated record
      return await this.findById(id);
    } catch (error) {
      logger.error('Error in update', {
        table: this.tableName,
        id,
        data,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Delete record
   * @param {number} id - Record ID
   * @returns {Promise<boolean>}
   */
  async delete(id) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      const sql = `DELETE FROM ${this.tableName} WHERE ${this.getIdColumn()} = ?`;
      
      const [result] = await connection.execute(sql, [id]);
      
      return result.affectedRows > 0;
    } catch (error) {
      logger.error('Error in delete', {
        table: this.tableName,
        id,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Execute operations within a database transaction
   * @param {Function} callback - Async function containing operations
   * @returns {Promise<*>} Result from callback
   */
  async executeTransaction(callback) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      // Start transaction
      await connection.beginTransaction();
      
      logger.debug('Transaction started', {
        table: this.tableName
      });

      // Execute callback with connection
      const result = await callback(connection);

      // Commit transaction
      await connection.commit();
      
      logger.debug('Transaction committed', {
        table: this.tableName
      });

      return result;
    } catch (error) {
      // Rollback on error
      if (connection) {
        try {
          await connection.rollback();
          logger.warn('Transaction rolled back', {
            table: this.tableName,
            error: error.message
          });
        } catch (rollbackError) {
          logger.error('Error during transaction rollback', {
            table: this.tableName,
            originalError: error.message,
            rollbackError: rollbackError.message
          });
        }
      }

      logger.error('Transaction failed', {
        table: this.tableName,
        error: error.message,
        stack: error.stack
      });

      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Get the primary key column name for the table
   * Override this method in child classes if using different naming convention
   * @returns {string}
   */
  getIdColumn() {
    // Default convention: tableName + 'ID'
    // e.g., 'user' -> 'userID', 'client' -> 'clientID'
    return `${this.tableName}ID`;
  }

  /**
   * Count records with optional filters
   * @param {Object} filters - Query filters
   * @returns {Promise<number>}
   */
  async count(filters = {}) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      const whereConditions = [];
      const params = [];
      
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          whereConditions.push(`${key} = ?`);
          params.push(value);
        }
      });

      let sql = `SELECT COUNT(*) as total FROM ${this.tableName}`;
      
      if (whereConditions.length > 0) {
        sql += ` WHERE ${whereConditions.join(' AND ')}`;
      }

      const [rows] = await connection.execute(sql, params);
      return rows[0].total;
    } catch (error) {
      logger.error('Error in count', {
        table: this.tableName,
        filters,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }

  /**
   * Check if record exists
   * @param {number} id - Record ID
   * @returns {Promise<boolean>}
   */
  async exists(id) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      
      const [rows] = await connection.execute(
        `SELECT 1 FROM ${this.tableName} WHERE ${this.getIdColumn()} = ? LIMIT 1`,
        [id]
      );
      
      return rows.length > 0;
    } catch (error) {
      logger.error('Error in exists', {
        table: this.tableName,
        id,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) {
        connection.release();
      }
    }
  }
}

module.exports = BaseRepository;
