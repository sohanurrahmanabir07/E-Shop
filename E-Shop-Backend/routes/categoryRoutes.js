const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/CategoryController');
const { authenticate, authorize } = require('../middlewares/auth');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { createCategoryValidator, updateCategoryValidator } = require('../validators/categoryValidator');
const validate = require('../middlewares/validator');

// Public routes
router.get('/', apiLimiter, categoryController.getAll);
router.get('/hierarchy', apiLimiter, categoryController.getHierarchy);
router.get('/:id', apiLimiter, categoryController.getById);
router.get('/:id/products', apiLimiter, categoryController.getRelatedProducts);

// Admin only routes
router.post('/', apiLimiter, authenticate, authorize('admin'), createCategoryValidator, validate, categoryController.create);
router.put('/:id', apiLimiter, authenticate, authorize('admin'), updateCategoryValidator, validate, categoryController.update);
router.delete('/:id', apiLimiter, authenticate, authorize('admin'), categoryController.delete);

module.exports = router;


