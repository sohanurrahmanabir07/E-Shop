const StripeStrategy = require('./StripeStrategy');
const BkashStrategy = require('./BkashStrategy');
const paymentRepository = require('../../repositories/PaymentRepository');
const orderRepository = require('../../repositories/OrderRepository');
const productRepository = require('../../repositories/ProductRepository');
const AppError = require('../../utils/AppError');

class PaymentService {
  constructor() {
    this.strategies = {
      stripe: new StripeStrategy(),
      bkash: new BkashStrategy()
    };
  }

  getStrategy(provider) {
    const strategy = this.strategies[provider.toLowerCase()];
    if (!strategy) {
      throw new AppError(`Payment provider ${provider} is not supported`, 400);
    }
    return strategy;
  }

  async createPayment(orderId, provider, metadata = {}) {
    // Get order
    const order = await orderRepository.findById(orderId, true);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.status !== 'pending') {
      throw new AppError('Order is not in pending status', 400);
    }

    // Get payment strategy
    const strategy = this.getStrategy(provider);

    // Create payment intent
    const paymentResult = await strategy.createPaymentIntent(
      order.totalAmount,
      provider === 'stripe' ? 'usd' : 'BDT',
      {
        orderId: order.id.toString(),
        userId: order.userId.toString(),
        ...metadata
      }
    );

    // Store payment record
    const payment = await paymentRepository.create({
      orderId: order.id,
      provider: provider.toLowerCase(),
      transactionId: paymentResult.transactionId,
      status: paymentResult.status,
      rawResponse: paymentResult.rawResponse
    });

    return {
      payment,
      paymentIntent: paymentResult
    };
  }

  async confirmPayment(paymentId, data = {}) {
    const payment = await paymentRepository.findById(paymentId);
    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    const strategy = this.getStrategy(payment.provider);
    const result = await strategy.confirmPayment(payment.transactionId, data);

    // Update payment status
    const updatedPayment = await paymentRepository.updateStatus(
      payment.id,
      result.status,
      result.rawResponse
    );

    // Update order status if payment succeeded
    if (result.status === 'success') {
      await orderRepository.updateStatus(payment.orderId, 'paid');
      await this.reduceStockForOrder(payment.orderId);
    }

    return updatedPayment;
  }

  async queryPayment(paymentId) {
    const payment = await paymentRepository.findById(paymentId);
    if (!payment) {
      throw new AppError('Payment not found', 404);
    }

    const strategy = this.getStrategy(payment.provider);
    const result = await strategy.queryPayment(payment.transactionId);

    // Update payment status
    const updatedPayment = await paymentRepository.updateStatus(
      payment.id,
      result.status,
      result.rawResponse
    );

    // Update order status if payment succeeded
    if (result.status === 'success' && payment.status !== 'success') {
      await orderRepository.updateStatus(payment.orderId, 'paid');
      await this.reduceStockForOrder(payment.orderId);
    }

    return updatedPayment;
  }

  async handleWebhook(provider, payload, signature) {
    const strategy = this.getStrategy(provider);
    const result = await strategy.handleWebhook(payload, signature);

    if (result) {
      const payment = await paymentRepository.findByTransactionId(result.transactionId);
      if (payment) {
        const updatedPayment = await paymentRepository.updateStatus(
          payment.id,
          result.status,
          result.rawResponse
        );

        if (result.status === 'success') {
          await orderRepository.updateStatus(payment.orderId, 'paid');
          await this.reduceStockForOrder(payment.orderId);
        }

        return updatedPayment;
      }
    }

    return null;
  }

  async reduceStockForOrder(orderId) {
    const order = await orderRepository.findById(orderId, true);
    if (!order || !order.orderItems) {
      return;
    }

    for (const item of order.orderItems) {
      await productRepository.reduceStock(item.productId, item.quantity);
    }
  }
}

module.exports = new PaymentService();


