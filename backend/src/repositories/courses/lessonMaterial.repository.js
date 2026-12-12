import LessonMaterial from "../../models/courses/lessonMaterial.model.js";

class LessonMaterialRepository {
  async findByLessonId(lessonId) {
    return await LessonMaterial.find({ lesson_id: lessonId })
      .sort({ order_number: 1 })
      .exec();
  }

  async findById(materialId) {
    return await LessonMaterial.findById(materialId).exec();
  }

  async create(materialData, { session } = {}) {
    if (session) {
      const [created] = await LessonMaterial.create([materialData], { session });
      return created;
    }
    return await LessonMaterial.create(materialData);
  }

  async updateById(materialId, updateData, { session } = {}) {
    return await LessonMaterial.findByIdAndUpdate(
      materialId,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async deleteById(materialId, { session } = {}) {
    return await LessonMaterial.findByIdAndDelete(materialId, { session }).exec();
  }

  async countByLessonId(lessonId) {
    return await LessonMaterial.countDocuments({ lesson_id: lessonId }).exec();
  }

  async updateOrder(materials, { session } = {}) {
    if (!Array.isArray(materials) || materials.length === 0) {
      return { modifiedCount: 0 };
    }
    const ops = materials.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { order_number: item.order_number } },
      },
    }));
    return await LessonMaterial.bulkWrite(ops, { session });
  }
}

export default new LessonMaterialRepository();
