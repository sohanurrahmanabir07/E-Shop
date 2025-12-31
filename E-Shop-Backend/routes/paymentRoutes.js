const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/PaymentController');
const { authenticate } = require('../middlewares/auth');
const { paymentLimiter, apiLimiter } = require('../middlewares/rateLimiter');
const { createPaymentValidator } = require('../validators/orderValidator');
const validate = require('../middlewares/validator');

// Protected routes
router.post('/', paymentLimiter, authenticate, createPaymentValidator, validate, paymentController.create);
router.post('/:paymentId/confirm', paymentLimiter, authenticate, paymentController.confirm);
router.get('/:paymentId', apiLimiter, authenticate, paymentController.query);

// Webhook routes (no authentication, handled by provider signatures)
router.post('/webhook/stripe', express.raw({ type: 'application/json' }), paymentController.webhookStripe);
router.post('/webhook/bkash', express.json(), paymentController.webhookBkash);

module.exports = router;


