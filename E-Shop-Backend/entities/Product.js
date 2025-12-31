class Product {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.sku = data.sku;
    this.description = data.description;
    this.price = parseFloat(data.price);
    this.stock = parseInt(data.stock);
    this.status = data.status;
    this.categoryId = data.categoryId || data.category_id;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
    this.category = data.category || null;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      sku: this.sku,
      description: this.description,
      price: this.price,
      stock: this.stock,
      status: this.status,
      categoryId: this.categoryId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      ...(this.category && { category: this.category })
    };
  }

  isActive() {
    return this.status === 'active';
  }

  hasStock(quantity) {
    return this.stock >= quantity;
  }

  static fromDatabase(row) {
    return new Product(row);
  }
}

module.exports = Product;


