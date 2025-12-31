const { body } = require('express-validator');

const createOrderValidator = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must have at least one item'),
  body('items.*.productId')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer')
];

const createPaymentValidator = [
  body('provider')
    .isIn(['stripe', 'bkash'])
    .withMessage('Provider must be either stripe or bkash'),
  body('metadata')
    .optional()
    .isObject()
    .withMessage('Metadata must be an object')
];

module.exports = {
  createOrderValidator,
  createPaymentValidator
};


