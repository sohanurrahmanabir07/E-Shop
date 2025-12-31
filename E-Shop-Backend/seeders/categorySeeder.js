const { sequelize } = require('../config/database');

const seedCategories = async () => {
  try {
    console.log('Seeding categories...');

    // Check if categories already exist
    const [existingCategories] = await sequelize.query(
      'SELECT COUNT(*) as count FROM categories',
      { type: sequelize.QueryTypes.SELECT }
    );

    if (parseInt(existingCategories.count) > 0) {
      console.log('Categories already exist, skipping category seeding');
      return;
    }

    // Insert root categories first
    await sequelize.query(
      `INSERT INTO categories (name, slug, description, parent_id, created_at, updated_at) VALUES
      ('Electronics', 'electronics', 'Electronic devices and accessories', NULL, NOW(), NOW()),
      ('Clothing', 'clothing', 'Fashion and apparel', NULL, NOW(), NOW()),
      ('Books', 'books', 'Books and literature', NULL, NOW(), NOW()),
      ('Home & Garden', 'home-garden', 'Home and garden products', NULL, NOW(), NOW())`,
      { type: sequelize.QueryTypes.INSERT }
    );

    // Get inserted category IDs
    const [electronics] = await sequelize.query(
      "SELECT id FROM categories WHERE slug = 'electronics' LIMIT 1",
      { type: sequelize.QueryTypes.SELECT }
    );

    const [clothing] = await sequelize.query(
      "SELECT id FROM categories WHERE slug = 'clothing' LIMIT 1",
      { type: sequelize.QueryTypes.SELECT }
    );

    // Insert subcategories
    await sequelize.query(
      `INSERT INTO categories (name, slug, description, parent_id, created_at, updated_at) VALUES
      ('Laptops', 'laptops', 'Laptops and notebooks', :electronicsId, NOW(), NOW()),
      ('Smartphones', 'smartphones', 'Mobile phones and accessories', :electronicsId, NOW(), NOW()),
      ('Tablets', 'tablets', 'Tablet devices', :electronicsId, NOW(), NOW()),
      ('Men\'s Clothing', 'mens-clothing', 'Men\'s fashion', :clothingId, NOW(), NOW()),
      ('Women\'s Clothing', 'womens-clothing', 'Women\'s fashion', :clothingId, NOW(), NOW()),
      ('Kids\' Clothing', 'kids-clothing', 'Children\'s fashion', :clothingId, NOW(), NOW())`,
      {
        replacements: {
          electronicsId: electronics.id,
          clothingId: clothing.id
        },
        type: sequelize.QueryTypes.INSERT
      }
    );

    console.log('Categories seeded successfully!');
  } catch (error) {
    console.error('Error seeding categories:', error);
    throw error;
  }
};

module.exports = seedCategories;


