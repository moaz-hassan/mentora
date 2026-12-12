import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

/**
 * Webhook idempotency store (Phase 4): guarantees each Stripe/PayPal
 * provider_event_id is processed at most once.
 */
const paymentEventSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => uuidv4(),
    },
    provider: {
      type: String,
      enum: ["stripe", "paypal"],
      default: "stripe",
      required: true,
    },
    provider_event_id: {
      type: String,
      required: true,
      unique: true,
    },
    event_type: {
      type: String,
      required: true,
    },
    payment_id: {
      type: String,
      ref: "Payment",
      default: null,
      index: true,
    },
    status: {
      type: String,
      enum: ["processed", "failed", "ignored"],
      default: "processed",
    },
    payload_summary: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    collection: "payment_events",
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

paymentEventSchema.virtual("id").get(function () {
  return this._id;
});

const PaymentEvent =
  mongoose.models.PaymentEvent || mongoose.model("PaymentEvent", paymentEventSchema);

export default PaymentEvent;
