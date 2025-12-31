const userService = require('../services/UserService');
const orderRepository = require('../repositories/OrderRepository');
const paymentRepository = require('../repositories/PaymentRepository');
const Response = require('../utils/Response');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

class UserController {
  register = catchAsync(async (req, res) => {
    const response = new Response(res);
    const result = await userService.register(req.body);
    response.success(result, 'User registered successfully', 201);
  });

  login = catchAsync(async (req, res) => {
    const response = new Response(res);
    const { email, password } = req.body;
    const result = await userService.login(email, password);
    response.success(result, 'Login successful');
  });

  getProfile = catchAsync(async (req, res) => {
    const response = new Response(res);
    const user = await userService.findById(req.userId);
    response.success(user.toJSON(), 'User profile retrieved successfully');
  });

  updateProfile = catchAsync(async (req, res) => {
    const response = new Response(res);
    const user = await userService.update(req.userId, req.body);
    response.success(user.toJSON(), 'Profile updated successfully');
  });

  getMyOrders = catchAsync(async (req, res) => {
    const response = new Response(res);
    const { page = 1, limit = 10, status } = req.query;
    
    const orders = await orderRepository.findByUserId(req.userId, {
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      status,
      includeItems: true
    });

    const total = orders.length;
    
    response.paginated(
      orders.map(order => order.toJSON()),
      {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      },
      'Orders retrieved successfully'
    );
  });

  getMyPayments = catchAsync(async (req, res) => {
    const response = new Response(res);
    
    // Get user's orders first
    const orders = await orderRepository.findByUserId(req.userId);
    const orderIds = orders.map(order => order.id);
    
    if (orderIds.length === 0) {
      return response.success([], 'No payments found');
    }

    // Get payments for user's orders
    const allPayments = [];
    for (const orderId of orderIds) {
      const payments = await paymentRepository.findByOrderId(orderId);
      allPayments.push(...payments);
    }

    response.success(
      allPayments.map(payment => payment.toJSON()),
      'Payments retrieved successfully'
    );
  });
}

module.exports = new UserController();


