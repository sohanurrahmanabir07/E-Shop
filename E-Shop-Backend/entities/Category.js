class Category {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.slug = data.slug;
    this.description = data.description;
    this.parentId = data.parentId || data.parent_id;
    this.createdAt = data.createdAt || data.created_at;
    this.updatedAt = data.updatedAt || data.updated_at;
    this.children = data.children || [];
    this.parent = data.parent || null;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      slug: this.slug,
      description: this.description,
      parentId: this.parentId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      ...(this.children && this.children.length > 0 && { children: this.children }),
      ...(this.parent && { parent: this.parent })
    };
  }

  static fromDatabase(row) {
    return new Category(row);
  }
}

module.exports = Category;


