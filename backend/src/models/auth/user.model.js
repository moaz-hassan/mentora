import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const profileSchema = new mongoose.Schema(
  {
    bio: { type: String, default: "" },
    avatar_url: { type: String, default: "" },
    headline: { type: String, default: "" },
    social_links: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { _id: false }
);

const securitySchema = new mongoose.Schema(
  {
    failed_logins: { type: Number, default: 0 },
    locked_until: { type: Date, default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => uuidv4(),
    },
    first_name: {
      type: String,
      required: true,
      trim: true,
    },
    last_name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "instructor", "admin"],
      default: "student",
      index: true,
    },
    is_email_verified: {
      type: Boolean,
      default: false,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    // Soft-delete marker (DP-08). Financial records are never removed with the user.
    deleted_at: {
      type: Date,
      default: null,
      index: true,
    },
    // Incremented on credential/role/status events to revoke all issued JWTs (DP-04).
    token_version: {
      type: Number,
      default: 0,
    },
    // Per-email login backoff state (DP-10). Internal only, never serialized.
    security: {
      type: securitySchema,
      default: () => ({}),
    },
    profile: {
      type: profileSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    collection: "users",
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        delete ret.password;
        delete ret.security;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret._id;
        delete ret.__v;
        delete ret.password;
        delete ret.security;
        return ret;
      },
    },
  }
);

userSchema.virtual("id").get(function () {
  return this._id;
});

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
