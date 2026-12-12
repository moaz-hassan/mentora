import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

/**
 * Instructor applications (DP-12).
 *
 * Students submit an application; an admin approves or rejects it.
 * Approval flips `users.role` to `instructor` (audited + notified).
 */
const instructorApplicationSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => uuidv4(),
    },
    user_id: {
      type: String,
      required: true,
      ref: "User",
    },
    motivation: {
      type: String,
      required: true,
      trim: true,
    },
    experience: {
      type: String,
      required: true,
      trim: true,
    },
    links: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    reviewed_by: {
      type: String,
      ref: "User",
      default: null,
      index: true,
    },
    reviewed_at: {
      type: Date,
      default: null,
    },
    rejection_reason: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "instructor_applications",
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

instructorApplicationSchema.index({ user_id: 1, status: 1 });
instructorApplicationSchema.index(
  { user_id: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "pending" },
  }
);

instructorApplicationSchema.virtual("id").get(function () {
  return this._id;
});

const InstructorApplication =
  mongoose.models.InstructorApplication ||
  mongoose.model("InstructorApplication", instructorApplicationSchema);

export default InstructorApplication;
