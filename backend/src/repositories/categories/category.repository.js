import Category from "../../models/categories/category.model.js";
import escapeRegex from "../../utils/escapeRegex.js";

class CategoryRepository {
  async findAll(filter = {}, sort = { name: 1 }) {
    return await Category.find(filter)
      .populate("SubCategories")
      .sort(sort)
      .exec();
  }

  async findById(id) {
    return await Category.findById(id)
      .populate("SubCategories")
      .exec();
  }

  async findByName(name) {
    const safe = escapeRegex(String(name || "").trim());
    return await Category.findOne({
      name: { $regex: new RegExp(`^${safe}$`, "i") },
    }).exec();
  }

  async create(categoryData, { session } = {}) {
    if (session) {
      const [created] = await Category.create([categoryData], { session });
      return created;
    }
    return await Category.create(categoryData);
  }

  async updateById(id, updateData, { session } = {}) {
    return await Category.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async deleteById(id, { session } = {}) {
    return await Category.findByIdAndDelete(id, { session }).exec();
  }

  async searchByName(searchTerm) {
    const safe = escapeRegex(String(searchTerm || "").trim());
    return await Category.find({
      name: { $regex: safe, $options: "i" },
    })
      .populate("SubCategories")
      .sort({ name: 1 })
      .limit(100)
      .exec();
  }
}

export default new CategoryRepository();
