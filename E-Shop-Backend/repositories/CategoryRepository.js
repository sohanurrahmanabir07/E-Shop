const { sequelize } = require('../config/database');
const Category = require('../entities/Category');

class CategoryRepository {
  async findById(id) {
    const [results] = await sequelize.query(
      `SELECT * FROM categories WHERE id = :id LIMIT 1`,
      {
        replacements: { id },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results ? Category.fromDatabase(results) : null;
  }

  async findAll() {
    const results = await sequelize.query(
      `SELECT * FROM categories ORDER BY created_at DESC`,
      {
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results.map(row => Category.fromDatabase(row));
  }

  async findByParentId(parentId) {
    const results = await sequelize.query(
      `SELECT * FROM categories WHERE parent_id = :parentId ORDER BY name ASC`,
      {
        replacements: { parentId: parentId || null },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results.map(row => Category.fromDatabase(row));
  }

  async findRootCategories() {
    return this.findByParentId(null);
  }

  async create(categoryData) {
    const [results] = await sequelize.query(
      `INSERT INTO categories (name, slug, description, parent_id, created_at, updated_at) 
       VALUES (:name, :slug, :description, :parentId, NOW(), NOW())`,
      {
        replacements: {
          name: categoryData.name,
          slug: categoryData.slug,
          description: categoryData.description || null,
          parentId: categoryData.parentId || null
        },
        type: sequelize.QueryTypes.INSERT
      }
    );
    return this.findById(results[0]);
  }

  async update(id, categoryData) {
    await sequelize.query(
      `UPDATE categories SET 
       name = :name,
       slug = :slug,
       description = :description,
       parent_id = :parentId,
       updated_at = NOW()
       WHERE id = :id`,
      {
        replacements: {
          id,
          name: categoryData.name,
          slug: categoryData.slug,
          description: categoryData.description || null,
          parentId: categoryData.parentId || null
        },
        type: sequelize.QueryTypes.UPDATE
      }
    );
    return this.findById(id);
  }

  async delete(id) {
    await sequelize.query(
      `DELETE FROM categories WHERE id = :id`,
      {
        replacements: { id },
        type: sequelize.QueryTypes.DELETE
      }
    );
  }

  async getFullHierarchy() {
    const results = await sequelize.query(
      `SELECT * FROM categories ORDER BY parent_id, name ASC`,
      {
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results.map(row => Category.fromDatabase(row));
  }
}

module.exports = new CategoryRepository();


