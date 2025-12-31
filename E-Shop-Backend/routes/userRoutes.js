const express = require('express');
const router = express.Router();
const userController = require('../controllers/UserController');
const { authenticate } = require('../middlewares/auth');
const { authLimiter, apiLimiter } = require('../middlewares/rateLimiter');
const { registerValidator, loginValidator, updateUserValidator } = require('../validators/userValidator');
const validate = require('../middlewares/validator');

// Public routes
router.post('/register', authLimiter, registerValidator, validate, userController.register);
router.post('/login', authLimiter, loginValidator, validate, userController.login);

// Protected routes
router.get('/profile', apiLimiter, authenticate, userController.getProfile);
router.put('/profile', apiLimiter, authenticate, updateUserValidator, validate, userController.updateProfile);
router.get('/orders', apiLimiter, authenticate, userController.getMyOrders);
router.get('/payments', apiLimiter, authenticate, userController.getMyPayments);

module.exports = router;


