const categoryRepository = require('../repositories/CategoryRepository');
const productRepository = require('../repositories/ProductRepository');
const { client } = require('../config/redis');
const Category = require('../entities/Category');
const AppError = require('../utils/AppError');

class CategoryService {
  constructor() {
    this.CACHE_KEY = 'category:hierarchy';
    this.CACHE_TTL = 3600; // 1 hour
  }

  // DFS to build category tree
  buildCategoryTree(categories, parentId = null) {
    const tree = [];
    
    const children = categories.filter(cat => {
      const catParentId = cat.parentId || cat.parent_id;
      return catParentId === parentId;
    });

    for (const category of children) {
      const categoryObj = category.toJSON ? category.toJSON() : category;
      const childCategories = this.buildCategoryTree(categories, category.id);
      
      if (childCategories.length > 0) {
        categoryObj.children = childCategories;
      }
      
      tree.push(categoryObj);
    }

    return tree;
  }

  // DFS to get all descendant category IDs
  getDescendantCategoryIds(categories, categoryId, visited = new Set()) {
    if (visited.has(categoryId)) {
      return [];
    }
    visited.add(categoryId);

    const descendants = [categoryId];
    
    for (const category of categories) {
      const catParentId = category.parentId || category.parent_id;
      if (catParentId === categoryId) {
        descendants.push(...this.getDescendantCategoryIds(categories, category.id, visited));
      }
    }

    return descendants;
  }

  async getCachedHierarchy() {
    try {
      const cached = await client.get(this.CACHE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (error) {
      console.error('Redis cache read error:', error);
    }
    return null;
  }

  async setCachedHierarchy(hierarchy) {
    try {
      await client.setEx(this.CACHE_KEY, this.CACHE_TTL, JSON.stringify(hierarchy));
    } catch (error) {
      console.error('Redis cache write error:', error);
    }
  }

  async getCategoryHierarchy(useCache = true) {
    // Try to get from cache first
    if (useCache) {
      const cached = await this.getCachedHierarchy();
      if (cached) {
        return cached;
      }
    }

    // Fetch from database
    const categories = await categoryRepository.getFullHierarchy();
    
    // Build tree using DFS
    const hierarchy = this.buildCategoryTree(categories);

    // Cache the result
    await this.setCachedHierarchy(hierarchy);

    return hierarchy;
  }

  async getRelatedProducts(categoryId, limit = 10) {
    // Get category hierarchy from cache or DB
    const hierarchy = await this.getCategoryHierarchy();
    
    // Flatten hierarchy to get all categories
    const allCategories = await categoryRepository.getFullHierarchy();
    
    // Use DFS to get all descendant category IDs
    const categoryIds = this.getDescendantCategoryIds(allCategories, categoryId);
    
    // Get products from all these categories
    const products = await productRepository.findByCategoryIds(categoryIds);
    
    // Return limited results
    return products.slice(0, limit);
  }

  async invalidateCache() {
    try {
      await client.del(this.CACHE_KEY);
    } catch (error) {
      console.error('Redis cache deletion error:', error);
    }
  }

  async findById(id) {
    const category = await categoryRepository.findById(id);
    if (!category) {
      throw new AppError('Category not found', 404);
    }
    return category;
  }

  async findAll() {
    return await categoryRepository.findAll();
  }

  async create(categoryData) {
    // Check if parent exists
    if (categoryData.parentId) {
      const parent = await categoryRepository.findById(categoryData.parentId);
      if (!parent) {
        throw new AppError('Parent category not found', 404);
      }
    }

    const category = await categoryRepository.create(categoryData);
    await this.invalidateCache();
    return category;
  }

  async update(id, categoryData) {
    const category = await this.findById(id);

    // Prevent circular reference
    if (categoryData.parentId === id) {
      throw new AppError('Category cannot be its own parent', 400);
    }

    // Check if parent exists
    if (categoryData.parentId) {
      const parent = await categoryRepository.findById(categoryData.parentId);
      if (!parent) {
        throw new AppError('Parent category not found', 404);
      }
    }

    const updatedCategory = await categoryRepository.update(id, categoryData);
    await this.invalidateCache();
    return updatedCategory;
  }

  async delete(id) {
    const category = await this.findById(id);
    
    // Check if category has children
    const children = await categoryRepository.findByParentId(id);
    if (children.length > 0) {
      throw new AppError('Cannot delete category with child categories', 400);
    }

    await categoryRepository.delete(id);
    await this.invalidateCache();
    return category;
  }
}

module.exports = new CategoryService();


