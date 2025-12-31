const categoryService = require('../services/CategoryService');
const Response = require('../utils/Response');
const catchAsync = require('../utils/catchAsync');

class CategoryController {
  getAll = catchAsync(async (req, res) => {
    const response = new Response(res);
    const categories = await categoryService.findAll();
    response.success(
      categories.map(c => c.toJSON()),
      'Categories retrieved successfully'
    );
  });

  getHierarchy = catchAsync(async (req, res) => {
    const response = new Response(res);
    const hierarchy = await categoryService.getCategoryHierarchy();
    response.success(hierarchy, 'Category hierarchy retrieved successfully');
  });

  getRelatedProducts = catchAsync(async (req, res) => {
    const response = new Response(res);
    const { id } = req.params;
    const { limit = 10 } = req.query;
    const products = await categoryService.getRelatedProducts(
      parseInt(id),
      parseInt(limit)
    );
    response.success(
      products.map(p => p.toJSON()),
      'Related products retrieved successfully'
    );
  });

  getById = catchAsync(async (req, res) => {
    const response = new Response(res);
    const category = await categoryService.findById(req.params.id);
    response.success(category.toJSON(), 'Category retrieved successfully');
  });

  create = catchAsync(async (req, res) => {
    const response = new Response(res);
    const category = await categoryService.create(req.body);
    response.success(category.toJSON(), 'Category created successfully', 201);
  });

  update = catchAsync(async (req, res) => {
    const response = new Response(res);
    const category = await categoryService.update(req.params.id, req.body);
    response.success(category.toJSON(), 'Category updated successfully');
  });

  delete = catchAsync(async (req, res) => {
    const response = new Response(res);
    await categoryService.delete(req.params.id);
    response.success(null, 'Category deleted successfully');
  });
}

module.exports = new CategoryController();


