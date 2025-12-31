const { sequelize } = require('../config/database');
const Payment = require('../entities/Payment');

class PaymentRepository {
  async findById(id) {
    const [results] = await sequelize.query(
      `SELECT * FROM payments WHERE id = :id LIMIT 1`,
      {
        replacements: { id },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results ? Payment.fromDatabase(results) : null;
  }

  async findByTransactionId(transactionId) {
    const [results] = await sequelize.query(
      `SELECT * FROM payments WHERE transaction_id = :transactionId LIMIT 1`,
      {
        replacements: { transactionId },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results ? Payment.fromDatabase(results) : null;
  }

  async findByOrderId(orderId) {
    const results = await sequelize.query(
      `SELECT * FROM payments WHERE order_id = :orderId ORDER BY created_at DESC`,
      {
        replacements: { orderId },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results.map(row => Payment.fromDatabase(row));
  }

  async create(paymentData) {
    const [results] = await sequelize.query(
      `INSERT INTO payments (order_id, provider, transaction_id, status, raw_response, created_at, updated_at) 
       VALUES (:orderId, :provider, :transactionId, :status, :rawResponse, NOW(), NOW())`,
      {
        replacements: {
          orderId: paymentData.orderId,
          provider: paymentData.provider,
          transactionId: paymentData.transactionId,
          status: paymentData.status || 'pending',
          rawResponse: paymentData.rawResponse ? JSON.stringify(paymentData.rawResponse) : null
        },
        type: sequelize.QueryTypes.INSERT
      }
    );
    return this.findById(results[0]);
  }

  async updateStatus(id, status, rawResponse = null) {
    let query = `UPDATE payments SET status = :status, updated_at = NOW()`;
    const replacements = { id, status };

    if (rawResponse) {
      query += `, raw_response = :rawResponse`;
      replacements.rawResponse = JSON.stringify(rawResponse);
    }

    query += ` WHERE id = :id`;

    await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.UPDATE
    });
    return this.findById(id);
  }

  async updateByTransactionId(transactionId, status, rawResponse = null) {
    let query = `UPDATE payments SET status = :status, updated_at = NOW()`;
    const replacements = { transactionId, status };

    if (rawResponse) {
      query += `, raw_response = :rawResponse`;
      replacements.rawResponse = JSON.stringify(rawResponse);
    }

    query += ` WHERE transaction_id = :transactionId`;

    await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.UPDATE
    });
    return this.findByTransactionId(transactionId);
  }
}

module.exports = new PaymentRepository();


