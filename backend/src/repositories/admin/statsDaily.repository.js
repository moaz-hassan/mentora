import StatsDaily from "../../models/admin/statsDaily.model.js";

const toDateKey = (date = new Date()) => new Date(date).toISOString().slice(0, 10);

class StatsDailyRepository {
  async incrementToday(increments = {}, { session } = {}) {
    const now = new Date();
    const key = toDateKey(now);
    const dayStart = new Date(`${key}T00:00:00.000Z`);

    return await StatsDaily.findByIdAndUpdate(
      key,
      {
        $setOnInsert: { date: dayStart },
        $inc: increments,
      },
      { upsert: true, returnDocument: "after", session }
    )
      .lean()
      .exec();
  }

  async findRange(startDate, endDate) {
    return await StatsDaily.find({
      date: { $gte: new Date(startDate), $lte: new Date(endDate) },
    })
      .sort({ date: 1 })
      .lean()
      .exec();
  }
}

export default new StatsDailyRepository();
