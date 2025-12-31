class PaymentStrategy {
  async createPaymentIntent(amount, currency, metadata) {
    throw new Error('createPaymentIntent method must be implemented');
  }

  async confirmPayment(paymentId, data) {
    throw new Error('confirmPayment method must be implemented');
  }

  async queryPayment(paymentId) {
    throw new Error('queryPayment method must be implemented');
  }

  async handleWebhook(payload, signature) {
    throw new Error('handleWebhook method must be implemented');
  }
}

module.exports = PaymentStrategy;


