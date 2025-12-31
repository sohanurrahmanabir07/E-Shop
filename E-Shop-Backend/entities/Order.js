class Order {
  constructor(data) {
    this.id = data.id;
    this.userId = data.userId || data.user_id;
    this.totalAmount = parseFloat(data.totalAmount || data.total_amount);
    this.status = data.status;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
    this.user = data.user || null;
    this.orderItems = data.orderItems || [];
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      totalAmount: this.totalAmount,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      ...(this.user && { user: this.user }),
      ...(this.orderItems && this.orderItems.length > 0 && { orderItems: this.orderItems })
    };
  }

  calculateTotal(items) {
    return items.reduce((total, item) => {
      return total + (parseFloat(item.price) * parseInt(item.quantity));
    }, 0);
  }

  static fromDatabase(row) {
    return new Order(row);
  }
}

module.exports = Order;


