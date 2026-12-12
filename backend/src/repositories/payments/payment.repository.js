import Payment from "../../models/payments/payment.model.js";

class PaymentRepository {
  async findById(id, { session } = {}) {
    return await Payment.findById(id).session(session || null).exec();
  }

  async findAll(filter = {}, options = {}) {
    const { skip = 0, limit = 50, sort = { createdAt: -1 } } = options;
    return await Payment.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(Math.min(limit, 200))
      .exec();
  }

  async findOne(filter, { session } = {}) {
    return await Payment.findOne(filter).session(session || null).exec();
  }

  async create(data, { session } = {}) {
    if (session) {
      const [created] = await Payment.create([data], { session });
      return created;
    }
    return await Payment.create(data);
  }

  async updateById(id, updateData, { session } = {}) {
    return await Payment.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async deleteById(id, { session } = {}) {
    return await Payment.findByIdAndDelete(id, { session }).exec();
  }

  async count(filter = {}) {
    return await Payment.countDocuments(filter).exec();
  }

  async aggregate(pipeline) {
    return await Payment.aggregate(pipeline);
  }
}

export default new PaymentRepository();
