import Coupon from "../../models/payments/coupon.model.js";
import escapeRegex from "../../utils/escapeRegex.js";

class CouponRepository {
  async findById(id) {
    return await Coupon.findById(id).exec();
  }

  async findAll(filter = {}, { limit = 100, skip = 0 } = {}) {
    return await Coupon.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Math.min(limit, 200))
      .exec();
  }

  async findOne(filter) {
    return await Coupon.findOne(filter).exec();
  }

  async create(data, { session } = {}) {
    if (session) {
      const [created] = await Coupon.create([data], { session });
      return created;
    }
    return await Coupon.create(data);
  }

  async updateById(id, updateData, { session } = {}) {
    return await Coupon.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: "after", runValidators: true, session }
    ).exec();
  }

  async deleteById(id, { session } = {}) {
    return await Coupon.findByIdAndDelete(id, { session }).exec();
  }

  async updateManyByFilter(filter, updateData, { session } = {}) {
    return await Coupon.updateMany(filter, { $set: updateData }, { runValidators: true, session }).exec();
  }

  /** Atomic usage increment that guarantees `used_count` never exceeds `max_uses`. */
  async claimUsage(couponId, { session } = {}) {
    return await Coupon.findOneAndUpdate(
      {
        _id: couponId,
        is_active: true,
        $or: [
          { max_uses: null },
          { max_uses: { $exists: false } },
          { $expr: { $lt: ["$used_count", "$max_uses"] } },
        ],
      },
      { $inc: { used_count: 1 } },
      { returnDocument: "after", session }
    ).exec();
  }

  async findByCourseId(courseId) {
    return await Coupon.find({ course_id: courseId }).limit(100).exec();
  }

  async findActiveCoupon(code, courseId) {
    const now = new Date();
    const matches = await Coupon.find({
      code: code.toUpperCase().trim(),
      is_active: true,
      discount_start_date: { $lte: now },
      discount_end_date: { $gte: now },
      $or: [{ course_id: courseId }, { is_global: true }],
    })
      .limit(2)
      .exec();

    // Prefer course-specific coupon over global coupon if both match.
    return matches.find((c) => String(c.course_id) === String(courseId)) || matches[0] || null;
  }

  async findActiveGlobalCoupon() {
    const now = new Date();
    return await Coupon.findOne({
      is_global: true,
      is_active: true,
      discount_start_date: { $lte: now },
      discount_end_date: { $gte: now },
    }).exec();
  }

  async findExpiredActive() {
    return await Coupon.find({
      is_active: true,
      discount_end_date: { $lt: new Date() },
    })
      .limit(500)
      .exec();
  }

  async searchByCode(searchTerm) {
    const safe = escapeRegex(String(searchTerm || "").trim());
    return await Coupon.find({
      code: { $regex: safe, $options: "i" },
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .exec();
  }
}

export default new CouponRepository();
