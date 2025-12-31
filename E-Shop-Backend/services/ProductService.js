const productRepository = require('../repositories/ProductRepository');
const AppError = require('../utils/AppError');

class ProductService {
  async findById(id) {
    const product = await productRepository.findById(id);
    if (!product) {
      throw new AppError('Product not found', 404);
    }
    return product;
  }

  async findAll(options = {}) {
    const { page = 1, limit = 10, status, categoryId } = options;
    const offset = (page - 1) * limit;

    const products = await productRepository.findAll({
      limit,
      offset,
      status,
      categoryId
    });

    const total = await productRepository.count({ status, categoryId });

    return {
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  async create(productData) {
    // Check if SKU already exists
    const existingProduct = await productRepository.findBySku(productData.sku);
    if (existingProduct) {
      throw new AppError('SKU already exists', 400);
    }

    return await productRepository.create(productData);
  }

  async update(id, productData) {
    const product = await this.findById(id);

    // Check if SKU is being changed and if it's already taken
    if (productData.sku && productData.sku !== product.sku) {
      const existingProduct = await productRepository.findBySku(productData.sku);
      if (existingProduct) {
        throw new AppError('SKU already exists', 400);
      }
    }

    return await productRepository.update(id, productData);
  }

  async delete(id) {
    const product = await this.findById(id);
    await productRepository.delete(id);
    return product;
  }

  async reduceStock(id, quantity) {
    const product = await this.findById(id);
    
    if (!product.hasStock(quantity)) {
      throw new AppError('Insufficient stock', 400);
    }

    await productRepository.reduceStock(id, quantity);
    return await this.findById(id);
  }
}

module.exports = new ProductService();


