const express = require('express');
const router = express.Router();
const productController = require('../controllers/ProductController');
const { authenticate, authorize } = require('../middlewares/auth');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { createProductValidator, updateProductValidator } = require('../validators/productValidator');
const validate = require('../middlewares/validator');

// Public routes
router.get('/', apiLimiter, productController.getAll);
router.get('/:id', apiLimiter, productController.getById);

// Admin only routes
router.post('/', apiLimiter, authenticate, authorize('admin'), createProductValidator, validate, productController.create);
router.put('/:id', apiLimiter, authenticate, authorize('admin'), updateProductValidator, validate, productController.update);
router.delete('/:id', apiLimiter, authenticate, authorize('admin'), productController.delete);

module.exports = router;


