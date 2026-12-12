import InstructorApplication from "../../models/users/instructor_application.model.js";

class InstructorApplicationRepository {
  async create(data) {
    return await InstructorApplication.create(data);
  }

  async findById(id) {
    return await InstructorApplication.findById(id).exec();
  }

  async findPendingByUser(userId) {
    return await InstructorApplication.findOne({
      user_id: userId,
      status: "pending",
    }).exec();
  }

  /**
   * Atomic compare-and-set: only a `pending` application can transition.
   * Returns null when the application is missing or no longer pending.
   */
  async findOneAndUpdatePending(id, updateData, { session } = {}) {
    return await InstructorApplication.findOneAndUpdate(
      { _id: id, status: "pending" },
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async find(filter = {}, options = {}) {
    const { skip = 0, limit = 20, sort = { createdAt: -1 } } = options;
    return await InstructorApplication.find(filter)
      .populate("user_id", "first_name last_name email role")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .exec();
  }

  async count(filter = {}) {
    return await InstructorApplication.countDocuments(filter).exec();
  }
}

export default new InstructorApplicationRepository();
