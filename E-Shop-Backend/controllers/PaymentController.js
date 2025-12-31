const paymentService = require('../services/payment/PaymentService');
const Response = require('../utils/Response');
const catchAsync = require('../utils/catchAsync');

class PaymentController {
  create = catchAsync(async (req, res) => {
    const response = new Response(res);
    const { orderId, provider, metadata } = req.body;
    const result = await paymentService.createPayment(orderId, provider, metadata);
    response.success({
      payment: result.payment.toJSON(),
      paymentIntent: result.paymentIntent
    }, 'Payment initiated successfully', 201);
  });

  confirm = catchAsync(async (req, res) => {
    const response = new Response(res);
    const { paymentId } = req.params;
    const payment = await paymentService.confirmPayment(paymentId, req.body);
    response.success(payment.toJSON(), 'Payment confirmed successfully');
  });

  query = catchAsync(async (req, res) => {
    const response = new Response(res);
    const { paymentId } = req.params;
    const payment = await paymentService.queryPayment(paymentId);
    response.success(payment.toJSON(), 'Payment status retrieved successfully');
  });

  webhookStripe = catchAsync(async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const result = await paymentService.handleWebhook('stripe', req.body, sig);
    
    if (result) {
      res.status(200).json({ received: true });
    } else {
      res.status(200).json({ received: true, processed: false });
    }
  });

  webhookBkash = catchAsync(async (req, res) => {
    // bKash webhook handling would depend on their webhook format
    const result = await paymentService.handleWebhook('bkash', req.body, null);
    
    if (result) {
      res.status(200).json({ received: true });
    } else {
      res.status(200).json({ received: true, processed: false });
    }
  });
}

module.exports = new PaymentController();


