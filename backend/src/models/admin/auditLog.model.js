import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

/**
 * Unified audit log.
 *
 * `category:"admin"`  → admin-surface actions (written by auditLog middleware / logs.service)
 * `category:"security"` → auth & account security events (DP-14)
 *
 * NOTE: this schema previously declared `action`/`target_*`/`details` while
 * `logs.service.js` wrote `action_type`/`resource_*`/`after_state` — Mongoose
 * strict mode silently dropped them. Both field families are now declared.
 */
const auditLogSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => uuidv4(),
    },
    category: {
      type: String,
      enum: ["admin", "security", "system", "moderation", "enrollment"],
      default: "admin",
      index: true,
    },
    admin_id: {
      type: String,
      ref: "User",
      index: true,
    },
    // Actor/target user for security events (login, register, role changes…).
    user_id: {
      type: String,
      ref: "User",
      default: null,
      index: true,
    },
    action: {
      type: String,
      default: "",
    },
    action_type: {
      type: String,
      default: "",
    },
    resource_type: {
      type: String,
      default: "",
    },
    resource_id: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      default: "",
    },
    user_agent: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      default: "",
    },
    before_state: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    after_state: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ip_address: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    collection: "audit_logs",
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

auditLogSchema.virtual("id").get(function () {
  return this._id;
});

auditLogSchema.virtual("Admin", {
  ref: "User",
  localField: "admin_id",
  foreignField: "_id",
  justOne: true,
});

// 365-day TTL retention policy + fast chronological queries
auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });
auditLogSchema.index({ category: 1, createdAt: -1 });

const AuditLog =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
