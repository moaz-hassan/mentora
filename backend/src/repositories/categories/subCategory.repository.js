import SubCategory from "../../models/categories/subCategory.model.js";
import escapeRegex from "../../utils/escapeRegex.js";

class SubCategoryRepository {
  async findAll(filter = {}, sort = { name: 1 }) {
    return await SubCategory.find(filter)
      .populate({ path: "category_id", model: "Category", select: "id name" })
      .sort(sort)
      .exec();
  }

  async findById(id) {
    return await SubCategory.findById(id)
      .populate({ path: "category_id", model: "Category", select: "id name" })
      .exec();
  }

  async findByCategoryId(categoryId) {
    return await SubCategory.find({ category_id: categoryId })
      .sort({ name: 1 })
      .exec();
  }

  async findByNameAndCategory(name, categoryId) {
    const safe = escapeRegex(String(name || "").trim());
    return await SubCategory.findOne({
      name: { $regex: new RegExp(`^${safe}$`, "i") },
      category_id: categoryId,
    }).exec();
  }

  async create(subCategoryData, { session } = {}) {
    if (session) {
      const [created] = await SubCategory.create([subCategoryData], { session });
      return created;
    }
    return await SubCategory.create(subCategoryData);
  }

  async updateById(id, updateData, { session } = {}) {
    return await SubCategory.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async deleteById(id, { session } = {}) {
    return await SubCategory.findByIdAndDelete(id, { session }).exec();
  }
}

export default new SubCategoryRepository();
