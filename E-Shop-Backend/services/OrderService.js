const orderRepository = require('../repositories/OrderRepository');
const productRepository = require('../repositories/ProductRepository');
const Order = require('../entities/Order');
const OrderItem = require('../entities/OrderItem');
const AppError = require('../utils/AppError');

class OrderService {
  // Deterministic algorithm to calculate order totals
  calculateOrderTotal(items) {
    if (!items || items.length === 0) {
      return 0;
    }

    return items.reduce((total, item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(item.quantity) || 0;
      const subtotal = price * quantity;
      return total + subtotal;
    }, 0);
  }

  // Deterministic algorithm to calculate item subtotals
  calculateItemSubtotal(price, quantity) {
    const priceNum = parseFloat(price) || 0;
    const quantityNum = parseInt(quantity) || 0;
    return priceNum * quantityNum;
  }

  async createOrder(userId, items) {
    if (!items || items.length === 0) {
      throw new AppError('Order must have at least one item', 400);
    }

    // Validate and prepare order items
    const orderItems = [];
    for (const item of items) {
      const product = await productRepository.findById(item.productId);
      if (!product) {
        throw new AppError(`Product with ID ${item.productId} not found`, 404);
      }

      if (!product.isActive()) {
        throw new AppError(`Product ${product.name} is not active`, 400);
      }

      if (!product.hasStock(item.quantity)) {
        throw new AppError(`Insufficient stock for product ${product.name}`, 400);
      }

      const subtotal = this.calculateItemSubtotal(product.price, item.quantity);
      orderItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
        subtotal
      });
    }

    // Calculate total amount
    const totalAmount = this.calculateOrderTotal(orderItems);

    // Create order
    const order = await orderRepository.create({
      userId,
      totalAmount,
      status: 'pending',
      items: orderItems
    });

    return order;
  }

  async findById(id, userId = null) {
    const order = await orderRepository.findById(id, true);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Check if user owns this order
    if (userId && order.userId !== userId) {
      throw new AppError('Unauthorized to view this order', 403);
    }

    return order;
  }

  async findByUserId(userId, options = {}) {
    const { page = 1, limit = 10, status } = options;
    const offset = (page - 1) * limit;

    const orders = await orderRepository.findByUserId(userId, {
      limit: parseInt(limit),
      offset: parseInt(offset),
      status,
      includeItems: true
    });

    const total = await orderRepository.countByUserId(userId, status);

    return {
      orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    };
  }

  async cancelOrder(id, userId) {
    const order = await this.findById(id, userId);

    if (order.status !== 'pending') {
      throw new AppError('Only pending orders can be canceled', 400);
    }

    return await orderRepository.updateStatus(id, 'canceled');
  }

  async updateOrderStatus(id, status) {
    const order = await this.findById(id);
    
    const validStatuses = ['pending', 'paid', 'canceled'];
    if (!validStatuses.includes(status)) {
      throw new AppError('Invalid order status', 400);
    }

    return await orderRepository.updateStatus(id, status);
  }
}

module.exports = new OrderService();

