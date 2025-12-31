const { sequelize } = require('../config/database');
const User = require('../entities/User');
const AppError = require('../utils/AppError');

class UserRepository {
  async findById(id) {
    const [results] = await sequelize.query(
      `SELECT * FROM users WHERE id = :id LIMIT 1`,
      {
        replacements: { id },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results ? User.fromDatabase(results) : null;
  }

  async findByEmail(email) {
    const [results] = await sequelize.query(
      `SELECT * FROM users WHERE email = :email LIMIT 1`,
      {
        replacements: { email },
        type: sequelize.QueryTypes.SELECT
      }
    );
    return results ? User.fromDatabase(results) : null;
  }

  async create(userData) {
    const [results] = await sequelize.query(
      `INSERT INTO users (email, password, first_name, last_name, role, created_at, updated_at) 
       VALUES (:email, :password, :firstName, :lastName, :role, NOW(), NOW())`,
      {
        replacements: {
          email: userData.email,
          password: userData.password,
          firstName: userData.firstName || null,
          lastName: userData.lastName || null,
          role: userData.role || 'user'
        },
        type: sequelize.QueryTypes.INSERT
      }
    );
    return this.findById(results[0]);
  }

  async update(id, userData) {
    await sequelize.query(
      `UPDATE users SET 
       email = :email,
       first_name = :firstName,
       last_name = :lastName,
       role = :role,
       updated_at = NOW()
       WHERE id = :id`,
      {
        replacements: {
          id,
          email: userData.email,
          firstName: userData.firstName || null,
          lastName: userData.lastName || null,
          role: userData.role
        },
        type: sequelize.QueryTypes.UPDATE
      }
    );
    return this.findById(id);
  }

  async updatePassword(id, hashedPassword) {
    await sequelize.query(
      `UPDATE users SET password = :password, updated_at = NOW() WHERE id = :id`,
      {
        replacements: { id, password: hashedPassword },
        type: sequelize.QueryTypes.UPDATE
      }
    );
  }
}

module.exports = new UserRepository();


