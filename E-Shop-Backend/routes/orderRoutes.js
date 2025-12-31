const express = require('express');
const router = express.Router();
const orderController = require('../controllers/OrderController');
const { authenticate } = require('../middlewares/auth');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { createOrderValidator } = require('../validators/orderValidator');
const validate = require('../middlewares/validator');

// All routes require authentication
router.use(authenticate);

router.post('/', apiLimiter, createOrderValidator, validate, orderController.create);
router.get('/', apiLimiter, orderController.getMyOrders);
router.get('/:id', apiLimiter, orderController.getById);
router.put('/:id/cancel', apiLimiter, orderController.cancel);

module.exports = router;


