import mongoose from "mongoose";

/**
 * Pre-aggregated daily platform analytics rollup (`stats_daily`).
 * Keyed by ISO date string `YYYY-MM-DD` for O(1) dashboard range reads.
 */
const statsDailySchema = new mongoose.Schema(
  {
    _id: {
      type: String, // e.g., "2026-12-11"
      required: true,
    },
    date: {
      type: Date,
      required: true,
      index: true,
    },
    new_users: { type: Number, default: 0 },
    new_courses: { type: Number, default: 0 },
    new_enrollments: { type: Number, default: 0 },
    completed_payments: { type: Number, default: 0 },
    gross_revenue: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    collection: "stats_daily",
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const StatsDaily =
  mongoose.models.StatsDaily || mongoose.model("StatsDaily", statsDailySchema);

export default StatsDaily;
