# Quick Start Guide

## Prerequisites

1. **Node.js** (v14+)
2. **MySQL** (v8.0+)
3. **Redis** (v6.0+)

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup

Create the database:
```bash
mysql -u root -p
CREATE DATABASE eshop_db;
EXIT;
```

Run the migration script:
```bash
mysql -u root -p eshop_db < database/migrations.sql
```

### 3. Seed the Database (Optional)

Populate the database with initial data:
```bash
npm run seed
```

This creates:
- **Admin user**: admin@eshop.com / admin123
- **Test users**: user@eshop.com / user123, jane@eshop.com / user123
- **Sample categories**: Electronics, Clothing, Books, Home & Garden (with subcategories)
- **Sample products**: Laptops, smartphones, tablets, clothing items

### 4. Environment Configuration

Create a `.env` file in the root directory:
```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=eshop_db

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRES_IN=7d

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Stripe (get from https://dashboard.stripe.com/test/apikeys)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# bKash (get from bKash developer portal)
BKASH_APP_KEY=your_bkash_app_key
BKASH_APP_SECRET=your_bkash_app_secret
BKASH_USERNAME=your_bkash_username
BKASH_PASSWORD=your_bkash_password
BKASH_BASE_URL=https://tokenized.sandbox.bka.sh/v1.2.0-beta
```

### 5. Start Redis
```bash
redis-server
```

### 6. Start the Application
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## Testing the API

### 1. Register a User
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Save the token from the response for authenticated requests.

### 3. Create a Category (Admin)
```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Electronics",
    "slug": "electronics",
    "description": "Electronic products"
  }'
```

### 4. Create a Product (Admin)
```bash
curl -X POST http://localhost:3000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Laptop",
    "sku": "LAP-001",
    "description": "High performance laptop",
    "price": 999.99,
    "stock": 10,
    "status": "active",
    "categoryId": 1
  }'
```

### 5. Create an Order
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "items": [
      {
        "productId": 1,
        "quantity": 2
      }
    ]
  }'
```

### 6. Create Payment
```bash
curl -X POST http://localhost:3000/api/payments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "orderId": 1,
    "provider": "stripe",
    "metadata": {
      "callbackURL": "http://localhost:3000/api/payments/callback"
    }
  }'
```

## Creating an Admin User

To create an admin user, you can either:

1. **Directly in MySQL:**
```sql
INSERT INTO users (email, password, role, created_at, updated_at) 
VALUES ('admin@example.com', '$2a$10$hashed_password_here', 'admin', NOW(), NOW());
```

Generate the password hash using Node.js:
```javascript
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('your_password', 10);
console.log(hash);
```

2. **Or update an existing user:**
```sql
UPDATE users SET role = 'admin' WHERE email = 'user@example.com';
```

## API Documentation

See `README.md` for complete API endpoint documentation.

## Project Structure

- `config/` - Configuration files
- `models/` - Sequelize models
- `entities/` - Domain entities (OOP classes)
- `repositories/` - Data access layer (raw queries)
- `services/` - Business logic
- `controllers/` - Request handlers
- `routes/` - Route definitions
- `middlewares/` - Custom middlewares
- `validators/` - Request validators
- `utils/` - Utility classes

## Notes

- All database operations use Sequelize raw queries (`db.sequelize.query()`)
- Category hierarchy uses DFS algorithm with Redis caching
- Payment system implements Strategy Pattern (Stripe & bKash)
- Rate limiting is enabled on all endpoints
- Express-validator is used for request validation

