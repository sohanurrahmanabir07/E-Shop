const { sequelize } = require('../config/database');
const Product = require('../entities/Product');

class ProductRepository {
  async findById(id) {
    const [results] = await sequelize.query(
      `SELECT p.*, c.id as category_id, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = :id LIMIT 1`,
      {
        replacements: { id },
        type: sequelize.QueryTypes.SELECT
      }
    );
    if (!results) return null;
    
    const product = Product.fromDatabase(results);
    if (results.category_id) {
      product.category = {
        id: results.category_id,
        name: results.category_name
      };
    }
    return product;
  }

  async findBySku(sku) {
    const [results] = await sequelize.query(
      `SELECT * FROM products WHERE sku = :sku LIMIT 1`,
      {
        replacements: { sku },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results ? Product.fromDatabase(results) : null;
  }

  async findAll(options = {}) {
    let query = `SELECT p.*, c.id as category_id, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1`;
    const replacements = {};

    if (options.status) {
      query += ` AND p.status = :status`;
      replacements.status = options.status;
    }

    if (options.categoryId) {
      query += ` AND p.category_id = :categoryId`;
      replacements.categoryId = options.categoryId;
    }

    query += ` ORDER BY p.created_at DESC`;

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

    return results.map(row => {
      const product = Product.fromDatabase(row);
      if (row.category_id) {
        product.category = {
          id: row.category_id,
          name: row.category_name
        };
      }
      return product;
    });
  }

  async count(options = {}) {
    let query = `SELECT COUNT(*) as total FROM products WHERE 1=1`;
    const replacements = {};

    if (options.status) {
      query += ` AND status = :status`;
      replacements.status = options.status;
    }

    if (options.categoryId) {
      query += ` AND category_id = :categoryId`;
      replacements.categoryId = options.categoryId;
    }

    const [results] = await sequelize.query(query, {
      replacements,
      type: sequelize.QueryTypes.SELECT
    });

    return parseInt(results.total);
  }

  async create(productData) {
    const [results] = await sequelize.query(
      `INSERT INTO products (name, sku, description, price, stock, status, category_id, created_at, updated_at) 
       VALUES (:name, :sku, :description, :price, :stock, :status, :categoryId, NOW(), NOW())`,
      {
        replacements: {
          name: productData.name,
          sku: productData.sku,
          description: productData.description || null,
          price: productData.price,
          stock: productData.stock || 0,
          status: productData.status || 'active',
          categoryId: productData.categoryId || null
        },
        type: sequelize.QueryTypes.INSERT
      }
    );
    return this.findById(results[0]);
  }

  async update(id, productData) {
    await sequelize.query(
      `UPDATE products SET 
       name = :name,
       sku = :sku,
       description = :description,
       price = :price,
       stock = :stock,
       status = :status,
       category_id = :categoryId,
       updated_at = NOW()
       WHERE id = :id`,
      {
        replacements: {
          id,
          name: productData.name,
          sku: productData.sku,
          description: productData.description || null,
          price: productData.price,
          stock: productData.stock,
          status: productData.status,
          categoryId: productData.categoryId || null
        },
        type: sequelize.QueryTypes.UPDATE
      }
    );
    return this.findById(id);
  }

  async delete(id) {
    await sequelize.query(
      `DELETE FROM products WHERE id = :id`,
      {
        replacements: { id },
        type: sequelize.QueryTypes.DELETE
      }
    );
  }

  async reduceStock(id, quantity) {
    await sequelize.query(
      `UPDATE products SET stock = stock - :quantity, updated_at = NOW() WHERE id = :id AND stock >= :quantity`,
      {
        replacements: { id, quantity },
        type: sequelize.QueryTypes.UPDATE
      }
    );
  }

  async findByCategoryIds(categoryIds) {
    const placeholders = categoryIds.map(() => '?').join(',');
    const results = await sequelize.query(
      `SELECT p.*, c.id as category_id, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.category_id IN (${placeholders}) AND p.status = 'active'
       ORDER BY p.created_at DESC`,
      {
        replacements: categoryIds,
        type: sequelize.QueryTypes.SELECT
      }
    );

    return results.map(row => {
      const product = Product.fromDatabase(row);
      if (row.category_id) {
        product.category = {
          id: row.category_id,
          name: row.category_name
        };
      }
      return product;
    });
  }
}

module.exports = new ProductRepository();


