const { sequelize } = require('../config/database');
const Order = require('../entities/Order');
const OrderItem = require('../entities/OrderItem');

class OrderRepository {
  async findById(id, includeItems = false) {
    const [results] = await sequelize.query(
      `SELECT o.*, u.id as user_id, u.email as user_email 
       FROM orders o 
       LEFT JOIN users u ON o.user_id = u.id 
       WHERE o.id = :id LIMIT 1`,
      {
        replacements: { id },
        type: sequelize.QueryTypes.SELECT
      }
    );
    if (!results) return null;

    const order = Order.fromDatabase(results);
    if (results.user_id) {
      order.user = {
        id: results.user_id,
        email: results.user_email
      };
    }

    if (includeItems) {
      order.orderItems = await this.findOrderItemsByOrderId(id);
    }

    return order;
  }

  async findByUserId(userId, options = {}) {
    let query = `SELECT o.*, u.id as user_id, u.email as user_email 
                 FROM orders o 
                 LEFT JOIN users u ON o.user_id = u.id 
                 WHERE o.user_id = :userId`;
    const replacements = { userId };

    if (options.status) {
      query += ` AND o.status = :status`;
      replacements.status = options.status;
    }

    query += ` ORDER BY o.created_at DESC`;

    if (options.limit) {
      query += ` LIMIT :limit`;
      replacements.limit = parseInt(options.limit);
      if (options.offset) {
        query += ` OFFSET :offset`;
        replacements.offset = parseInt(options.offset);
      }
    }

    const results = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT
    });

    const orders = results.map(row => {
      const order = Order.fromDatabase(row);
      if (row.user_id) {
        order.user = {
          id: row.user_id,
          email: row.user_email
        };
      }
      return order;
    });

    if (options.includeItems) {
      for (const order of orders) {
        order.orderItems = await this.findOrderItemsByOrderId(order.id);
      }
    }

    return orders;
  }

  async countByUserId(userId, status = null) {
    let query = `SELECT COUNT(*) as total FROM orders WHERE user_id = :userId`;
    const replacements = { userId };

    if (status) {
      query += ` AND status = :status`;
      replacements.status = status;
    }

    const [results] = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT
    });

    return parseInt(results.total);
  }

  async create(orderData) {
    const transaction = await sequelize.transaction();
    try {
      const [orderResults] = await sequelize.query(
        `INSERT INTO orders (user_id, total_amount, status, created_at, updated_at) 
         VALUES (:userId, :totalAmount, :status, NOW(), NOW())`,
        {
          replacements: {
            userId: orderData.userId,
            totalAmount: orderData.totalAmount,
            status: orderData.status || 'pending'
          },
          type: sequelize.QueryTypes.INSERT,
          transaction
        }
      );

      const orderId = orderResults[0];

      if (orderData.items && orderData.items.length > 0) {
        for (const item of orderData.items) {
          await sequelize.query(
            `INSERT INTO order_items (order_id, product_id, quantity, price, subtotal, created_at, updated_at) 
             VALUES (:orderId, :productId, :quantity, :price, :subtotal, NOW(), NOW())`,
            {
              replacements: {
                orderId,
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
                subtotal: item.subtotal
              },
              type: sequelize.QueryTypes.INSERT,
              transaction
            }
          );
        }
      }

      await transaction.commit();
      return this.findById(orderId, true);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updateStatus(id, status) {
    await sequelize.query(
      `UPDATE orders SET status = :status, updated_at = NOW() WHERE id = :id`,
      {
        replacements: { id, status },
        type: sequelize.QueryTypes.UPDATE
      }
    );
    return this.findById(id);
  }

  async findOrderItemsByOrderId(orderId) {
    const results = await sequelize.query(
      `SELECT oi.*, p.id as product_id, p.name as product_name, p.sku as product_sku 
       FROM order_items oi 
       LEFT JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = :orderId`,
      {
        replacements: { orderId },
        type: sequelize.QueryTypes.SELECT
      }
    );

    return results.map(row => {
      const item = OrderItem.fromDatabase(row);
      if (row.product_id) {
        item.product = {
          id: row.product_id,
          name: row.product_name,
          sku: row.product_sku
        };
      }
      return item;
    });
  }
}

module.exports = new OrderRepository();

