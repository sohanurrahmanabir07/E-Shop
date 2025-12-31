const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const seedUsers = async () => {
  try {
    console.log('Seeding users...');

    // Check if users already exist
    const [existingUsers] = await sequelize.query(
      'SELECT COUNT(*) as count FROM users',
      { type: sequelize.QueryTypes.SELECT }
    );

    if (parseInt(existingUsers.count) > 0) {
      console.log('Users already exist, skipping user seeding');
      return;
    }

    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const userPassword = await bcrypt.hash('user123', 10);

    // Insert users
    await sequelize.query(
      `INSERT INTO users (email, password, first_name, last_name, role, created_at, updated_at) VALUES
      ('admin@eshop.com', :adminPassword, 'Admin', 'User', 'admin', NOW(), NOW()),
      ('user@eshop.com', :userPassword, 'John', 'Doe', 'user', NOW(), NOW()),
      ('jane@eshop.com', :userPassword, 'Jane', 'Smith', 'user', NOW(), NOW())`,
      {
        replacements: {
          adminPassword,
          userPassword
        },
        type: sequelize.QueryTypes.INSERT
      }
    );

    console.log('Users seeded successfully!');
    console.log('Admin: admin@eshop.com / admin123');
    console.log('User: user@eshop.com / user123');
    console.log('User: jane@eshop.com / user123');
  } catch (error) {
    console.error('Error seeding users:', error);
    throw error;
  }
};

module.exports = seedUsers;


