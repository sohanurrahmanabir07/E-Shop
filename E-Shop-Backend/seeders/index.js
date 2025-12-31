const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import individual seeder functions
const seedUsers = require('./userSeeder');
const seedCategories = require('./categorySeeder');
const seedProducts = require('./productSeeder');

const seedAll = async () => {
  try {
    console.log('Starting database seeding...');
    
    // Connect to database
    await sequelize.authenticate();
    console.log('Database connected');

    // Seed in order (due to foreign key constraints)
    await seedUsers();
    await seedCategories();
    await seedProducts();

    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedAll();
}

module.exports = seedAll;


