const { sequelize } = require('../config/database');

const seedProducts = async () => {
  try {
    console.log('Seeding products...');

    // Check if products already exist
    const [existingProducts] = await sequelize.query(
      'SELECT COUNT(*) as count FROM products',
      { type: sequelize.QueryTypes.SELECT }
    );

    if (parseInt(existingProducts.count) > 0) {
      console.log('Products already exist, skipping product seeding');
      return;
    }

    // Get category IDs
    const [laptops] = await sequelize.query(
      "SELECT id FROM categories WHERE slug = 'laptops' LIMIT 1",
      { type: sequelize.QueryTypes.SELECT }
    );

    const [smartphones] = await sequelize.query(
      "SELECT id FROM categories WHERE slug = 'smartphones' LIMIT 1",
      { type: sequelize.QueryTypes.SELECT }
    );

    const [tablets] = await sequelize.query(
      "SELECT id FROM categories WHERE slug = 'tablets' LIMIT 1",
      { type: sequelize.QueryTypes.SELECT }
    );

    const [mensClothing] = await sequelize.query(
      "SELECT id FROM categories WHERE slug = 'mens-clothing' LIMIT 1",
      { type: sequelize.QueryTypes.SELECT }
    );

    const [womensClothing] = await sequelize.query(
      "SELECT id FROM categories WHERE slug = 'womens-clothing' LIMIT 1",
      { type: sequelize.QueryTypes.SELECT }
    );

    // Insert products
    await sequelize.query(
      `INSERT INTO products (name, sku, description, price, stock, status, category_id, created_at, updated_at) VALUES
      ('MacBook Pro 16"', 'MBP-16-001', 'Apple MacBook Pro 16-inch with M2 Pro chip', 2499.99, 15, 'active', :laptopsId, NOW(), NOW()),
      ('Dell XPS 13', 'Dell-XPS-13', 'Dell XPS 13 Ultrabook with Intel i7', 1299.99, 20, 'active', :laptopsId, NOW(), NOW()),
      ('HP Spectre x360', 'HP-Spectre-001', 'HP Spectre x360 2-in-1 Laptop', 1399.99, 12, 'active', :laptopsId, NOW(), NOW()),
      ('iPhone 15 Pro', 'IPH-15-Pro', 'Apple iPhone 15 Pro 256GB', 999.99, 30, 'active', :smartphonesId, NOW(), NOW()),
      ('Samsung Galaxy S24', 'SGS-24-001', 'Samsung Galaxy S24 Ultra 512GB', 1199.99, 25, 'active', :smartphonesId, NOW(), NOW()),
      ('Google Pixel 8', 'GPX-8-001', 'Google Pixel 8 Pro 256GB', 899.99, 18, 'active', :smartphonesId, NOW(), NOW()),
      ('iPad Pro 12.9"', 'IPAD-Pro-129', 'Apple iPad Pro 12.9-inch M2', 1099.99, 22, 'active', :tabletsId, NOW(), NOW()),
      ('Samsung Galaxy Tab S9', 'SGT-S9-001', 'Samsung Galaxy Tab S9 Ultra', 999.99, 15, 'active', :tabletsId, NOW(), NOW()),
      ('Men\'s Casual Shirt', 'MCS-001', 'Cotton casual shirt for men', 49.99, 50, 'active', :mensClothingId, NOW(), NOW()),
      ('Men\'s Jeans', 'MJ-001', 'Classic fit denim jeans', 79.99, 40, 'active', :mensClothingId, NOW(), NOW()),
      ('Women\'s Summer Dress', 'WSD-001', 'Floral print summer dress', 59.99, 35, 'active', :womensClothingId, NOW(), NOW()),
      ('Women\'s Handbag', 'WHB-001', 'Leather handbag with shoulder strap', 89.99, 28, 'active', :womensClothingId, NOW(), NOW())`,
      {
        replacements: {
          laptopsId: laptops ? laptops.id : null,
          smartphonesId: smartphones ? smartphones.id : null,
          tabletsId: tablets ? tablets.id : null,
          mensClothingId: mensClothing ? mensClothing.id : null,
          womensClothingId: womensClothing ? womensClothing.id : null
        },
        type: sequelize.QueryTypes.INSERT
      }
    );

    console.log('Products seeded successfully!');
  } catch (error) {
    console.error('Error seeding products:', error);
    throw error;
  }
};

module.exports = seedProducts;


