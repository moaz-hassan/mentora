import NotificationLog from "../../models/communication/notificationLog.model.js";

class NotificationLogRepository {
  async create(data, { session } = {}) {
    if (session) {
      const [created] = await NotificationLog.create([data], { session });
      return created;
    }
    return await NotificationLog.create(data);
  }

  async find(filter = {}, options = {}) {
    const { skip = 0, limit = 50, sort = { createdAt: -1 } } = options;
    return await NotificationLog.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(Math.min(limit, 200))
      .exec();
  }

  async findById(id) {
    return await NotificationLog.findById(id).exec();
  }

  async updateById(id, updateData, { session } = {}) {
    return await NotificationLog.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async count(filter = {}) {
    return await NotificationLog.countDocuments(filter).exec();
  }
}

export default new NotificationLogRepository();
