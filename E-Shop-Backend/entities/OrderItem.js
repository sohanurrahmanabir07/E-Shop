class OrderItem {
  constructor(data) {
    this.id = data.id;
    this.orderId = data.orderId || data.order_id;
    this.productId = data.productId || data.product_id;
    this.quantity = parseInt(data.quantity);
    this.price = parseFloat(data.price);
    this.subtotal = parseFloat(data.subtotal);
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
    this.product = data.product || null;
  }

  toJSON() {
    return {
      id: this.id,
      orderId: this.orderId,
      productId: this.productId,
      quantity: this.quantity,
      price: this.price,
      subtotal: this.subtotal,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      ...(this.product && { product: this.product })
    };
  }

  calculateSubtotal() {
    return this.price * this.quantity;
  }

  static fromDatabase(row) {
    return new OrderItem(row);
  }
}

module.exports = OrderItem;


