import AuditLog from "../../models/admin/auditLog.model.js";

class AuditLogRepository {
  async create(data, { session } = {}) {
    if (session) {
      const [created] = await AuditLog.create([data], { session });
      return created;
    }
    return await AuditLog.create(data);
  }

  async insertMany(docs, options = { ordered: false }) {
    return await AuditLog.insertMany(docs, options);
  }

  async find(filter = {}, options = {}) {
    const { skip = 0, limit = 50, sort = { createdAt: -1 } } = options;
    return await AuditLog.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(Math.min(limit, 200))
      .lean()
      .exec();
  }

  async count(filter = {}) {
    return await AuditLog.countDocuments(filter).exec();
  }

  async aggregate(pipeline) {
    return await AuditLog.aggregate(pipeline);
  }
}

export default new AuditLogRepository();
