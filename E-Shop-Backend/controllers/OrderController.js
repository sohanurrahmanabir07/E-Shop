const orderService = require('../services/OrderService');
const Response = require('../utils/Response');
const catchAsync = require('../utils/catchAsync');

class OrderController {
  create = catchAsync(async (req, res) => {
    const response = new Response(res);
    const order = await orderService.createOrder(req.userId, req.body.items);
    response.success(order.toJSON(), 'Order created successfully', 201);
  });

  getById = catchAsync(async (req, res) => {
    const response = new Response(res);
    const order = await orderService.findById(req.params.id, req.userId);
    response.success(order.toJSON(), 'Order retrieved successfully');
  });

  getMyOrders = catchAsync(async (req, res) => {
    const response = new Response(res);
    const { page = 1, limit = 10, status } = req.query;
    
    const result = await orderService.findByUserId(req.userId, {
      page: parseInt(page),
      limit: parseInt(limit),
      status
    });

    response.paginated(
      result.orders.map(order => order.toJSON()),
      result.pagination,
      'Orders retrieved successfully'
    );
  });

  cancel = catchAsync(async (req, res) => {
    const response = new Response(res);
    const order = await orderService.cancelOrder(req.params.id, req.userId);
    response.success(order.toJSON(), 'Order canceled successfully');
  });
}

module.exports = new OrderController();

