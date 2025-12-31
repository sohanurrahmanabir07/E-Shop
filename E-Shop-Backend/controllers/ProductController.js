const productService = require('../services/ProductService');
const Response = require('../utils/Response');
const catchAsync = require('../utils/catchAsync');

class ProductController {
  getAll = catchAsync(async (req, res) => {
    const response = new Response(res);
    const { page, limit, status, categoryId } = req.query;
    const result = await productService.findAll({ page, limit, status, categoryId });
    response.paginated(
      result.products.map(p => p.toJSON()),
      result.pagination,
      'Products retrieved successfully'
    );
  });

  getById = catchAsync(async (req, res) => {
    const response = new Response(res);
    const product = await productService.findById(req.params.id);
    response.success(product.toJSON(), 'Product retrieved successfully');
  });

  create = catchAsync(async (req, res) => {
    const response = new Response(res);
    const product = await productService.create(req.body);
    response.success(product.toJSON(), 'Product created successfully', 201);
  });

  update = catchAsync(async (req, res) => {
    const response = new Response(res);
    const product = await productService.update(req.params.id, req.body);
    response.success(product.toJSON(), 'Product updated successfully');
  });

  delete = catchAsync(async (req, res) => {
    const response = new Response(res);
    await productService.delete(req.params.id);
    response.success(null, 'Product deleted successfully');
  });
}

module.exports = new ProductController();


