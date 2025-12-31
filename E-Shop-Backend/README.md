# E-Shop API

A comprehensive e-commerce API built with Node.js, Express, Sequelize, and MySQL. Features user management, product management, order processing, and payment integration with Stripe and bKash.

## Features

- **User Management**: Registration, login, profile management
- **Product Management**: CRUD operations with categories
- **Order Management**: Create orders, track status, view order history
- **Payment Integration**: Stripe and bKash payment processing with Strategy Pattern
- **Category Hierarchy**: DFS-based category tree with Redis caching
- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Validation**: Express-validator for request validation
- **Rate Limiting**: Configurable rate limiting for API endpoints
- **Error Handling**: Centralized error handling with custom error classes

## Architecture

The project follows a layered architecture:

```
├── config/          # Configuration files (database, redis)
├── models/          # Sequelize models
├── entities/        # Domain entities (OOP classes)
├── repositories/    # Data access layer (using Sequelize raw queries)
├── services/        # Business logic layer
│   └── payment/     # Payment strategy implementations
├── controllers/     # Request handlers
├── routes/          # Route definitions
├── middlewares/     # Custom middlewares
├── validators/      # Express-validator rules
└── utils/           # Utility classes and helpers
```

## Design Patterns Implemented

1. **Strategy Pattern**: Payment system with Stripe and bKash providers
2. **Repository Pattern**: Data access abstraction
3. **OOP Classes**: User, Product, Order, Payment, Category entities
4. **DFS Algorithm**: Category hierarchy traversal for product recommendations
5. **Caching Strategy**: Redis caching for category hierarchy

## Requirements

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- Redis (v6.0 or higher)

## Installation

1. Clone the repository
```bash
git clone <repository-url>
cd E-Shop
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Set up the database
```bash
# Create database
mysql -u root -p
CREATE DATABASE eshop_db;

# Run the migration script
mysql -u root -p eshop_db < database/migrations.sql
```

5. Seed the database (optional, for initial data)
```bash
npm run seed
```

This will create:
- Admin user: admin@eshop.com / admin123
- Test users: user@eshop.com / user123, jane@eshop.com / user123
- Sample categories and products

5. Start Redis server
```bash
redis-server
```

6. Start the application
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## Environment Variables

See `.env.example` for all required environment variables:

- Database configuration
- JWT secret and expiration
- Redis configuration
- Stripe API keys
- bKash API credentials

## API Endpoints

### Authentication
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user

### Products
- `GET /api/products` - Get all products (paginated)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/hierarchy` - Get category tree (DFS)
- `GET /api/categories/:id` - Get category by ID
- `GET /api/categories/:id/products` - Get related products (DFS-based)
- `POST /api/categories` - Create category (Admin only)
- `PUT /api/categories/:id` - Update category (Admin only)
- `DELETE /api/categories/:id` - Delete category (Admin only)

### Orders
- `POST /api/orders` - Create order (Authenticated)
- `GET /api/orders` - Get user's orders (Authenticated)
- `GET /api/orders/:id` - Get order by ID (Authenticated)
- `PUT /api/orders/:id/cancel` - Cancel order (Authenticated)

### Payments
- `POST /api/payments` - Create payment intent (Authenticated)
- `POST /api/payments/:paymentId/confirm` - Confirm payment (Authenticated)
- `GET /api/payments/:paymentId` - Query payment status (Authenticated)
- `POST /api/payments/webhook/stripe` - Stripe webhook
- `POST /api/payments/webhook/bkash` - bKash webhook

### User Profile
- `GET /api/users/profile` - Get user profile (Authenticated)
- `PUT /api/users/profile` - Update user profile (Authenticated)
- `GET /api/users/orders` - Get user's orders (Authenticated)
- `GET /api/users/payments` - Get user's payments (Authenticated)

## Database Schema

### Users
- id (PK)
- email (unique)
- password (hashed)
- first_name
- last_name
- role (user/admin)
- timestamps

### Categories
- id (PK)
- name
- slug (unique)
- description
- parent_id (FK → categories.id)
- timestamps

### Products
- id (PK)
- name
- sku (unique)
- description
- price
- stock
- status (active/inactive)
- category_id (FK → categories.id)
- timestamps

### Orders
- id (PK)
- user_id (FK → users.id)
- total_amount
- status (pending/paid/canceled)
- timestamps

### Order Items
- id (PK)
- order_id (FK → orders.id)
- product_id (FK → products.id)
- quantity
- price
- subtotal
- timestamps

### Payments
- id (PK)
- order_id (FK → orders.id)
- provider (stripe/bkash)
- transaction_id (unique)
- status (pending/success/failed)
- raw_response (JSON)
- timestamps

## Rate Limiting

- Authentication endpoints: 5 requests per 15 minutes
- Payment endpoints: 5 requests per minute
- General API endpoints: 100 requests per 15 minutes

## Error Handling

The API uses a custom `AppError` class for consistent error responses. All errors are handled by a centralized error handler middleware.

## Testing

```bash
# Run tests (if implemented)
npm test
```

## License

ISC

