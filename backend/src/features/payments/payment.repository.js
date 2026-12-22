const BaseRepository = require('../../shared/database/BaseRepository');
const logger = require('../../shared/utils/logger');

const mapStatusToBilling = (status) => {
  if (status === 'completed' || status === 'paid') return 'paid';
  if (status === 'failed' || status === 'refunded' || status === 'cancelled') {
    return 'cancelled';
  }
  return 'pending';
};

const SELECT_PAYMENT_SQL = `
  SELECT p.*, b.jobOrderID, b.status AS status, p.amountPaid AS amount
  FROM payment p
  LEFT JOIN billing b ON p.billingID = b.billingID
`;

/**
 * Payment repository for payment management operations.
 */
class PaymentRepository extends BaseRepository {
  constructor() {
    super('payment');
  }

  /**
   * Ensure a billing row exists for a jobOrderID and return its billingID.
   * @param {number} jobOrderId - Job order ID
   * @returns {Promise<number>}
   */
  async ensureBillingForJobOrder(jobOrderId, status) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        'SELECT billingID FROM billing WHERE jobOrderID = ? LIMIT 1',
        [jobOrderId]
      );
      if (rows.length > 0) return rows[0].billingID;

      const [res] = await connection.execute(
        'INSERT INTO billing (jobOrderID, totalAmount, billingDate, status) ' +
          'VALUES (?, 0, CURDATE(), ?)',
        [jobOrderId, mapStatusToBilling(status)]
      );
      return res.insertId;
    } finally {
      if (connection) connection.release();
    }
  }

  async findAll() {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        `${SELECT_PAYMENT_SQL} ORDER BY p.paymentDate DESC, p.paymentID DESC`
      );
      return rows;
    } finally {
      if (connection) connection.release();
    }
  }

  async findById(id) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        `${SELECT_PAYMENT_SQL} WHERE p.paymentID = ? LIMIT 1`,
        [id]
      );
      return rows[0] || null;
    } finally {
      if (connection) connection.release();
    }
  }

  async findByJobOrderId(jobOrderId) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        `${SELECT_PAYMENT_SQL} WHERE b.jobOrderID = ? ORDER BY p.paymentDate DESC`,
        [jobOrderId]
      );
      return rows;
    } catch (error) {
      logger.error('[PaymentRepository] findByJobOrderId failed', {
        jobOrderId,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }

  async findByStatus(status) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        `${SELECT_PAYMENT_SQL} WHERE b.status = ? ORDER BY p.paymentDate DESC`,
        [mapStatusToBilling(status)]
      );
      return rows;
    } catch (error) {
      logger.error('[PaymentRepository] findByStatus failed', {
        status,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }

  async findByDateRange(startDate, endDate) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      const [rows] = await connection.execute(
        `${SELECT_PAYMENT_SQL} WHERE p.paymentDate >= ? AND p.paymentDate <= ? ` +
          'ORDER BY p.paymentDate DESC',
        [startDate, endDate]
      );
      return rows;
    } catch (error) {
      logger.error('[PaymentRepository] findByDateRange failed', {
        startDate,
        endDate,
        error: error.message
      });
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }
}

module.exports = PaymentRepository;
