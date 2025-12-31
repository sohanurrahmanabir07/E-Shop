class Payment {
  constructor(data) {
    this.id = data.id;
    this.orderId = data.orderId || data.order_id;
    this.provider = data.provider;
    this.transactionId = data.transactionId || data.transaction_id;
    this.status = data.status;
    this.rawResponse = data.rawResponse || data.raw_response;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
    this.order = data.order || null;
  }

  toJSON() {
    return {
      id: this.id,
      orderId: this.orderId,
      provider: this.provider,
      transactionId: this.transactionId,
      status: this.status,
      rawResponse: this.rawResponse,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      ...(this.order && { order: this.order })
    };
  }

  isSuccessful() {
    return this.status === 'success';
  }

  isPending() {
    return this.status === 'pending';
  }

  isFailed() {
    return this.status === 'failed';
  }

  static fromDatabase(row) {
    return new Payment(row);
  }
}

module.exports = Payment;


