import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

/**
 * Auth tokens (email verification / password reset).
 *
 * Hardened per DP-06: only the sha256 hash of the 6-digit code is stored
 * (`token_hash`), failed attempts are counted (`attempts`, capped in
 * `services/auth/token.service.js`), and the native MongoDB TTL index on
 * `expires_at` purges expired tokens automatically.
 */
const tokenSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => uuidv4(),
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    token_hash: {
      type: String,
      required: true,
      index: true,
    },
    attempts: {
      type: Number,
      default: 0,
    },
    purpose: {
      type: String,
      enum: ["verify-email", "reset-password"],
      required: true,
    },
    expires_at: {
      type: Date,
      required: true,
      index: { expireAfterSeconds: 0 }, // Native MongoDB TTL index automatically purges expired tokens!
    },
  },
  {
    timestamps: true,
    collection: "tokens",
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

tokenSchema.virtual("id").get(function () {
  return this._id;
});

const Token = mongoose.models.Token || mongoose.model("Token", tokenSchema);

export default Token;
