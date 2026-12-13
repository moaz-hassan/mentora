import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const conversationMessageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    course_ids: {
      type: [String],
      default: [],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const ragConversationSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => uuidv4(),
    },
    user_id: {
      type: String,
      ref: "User",
      default: null,
      index: true,
    },
    user_role: {
      type: String,
      default: "guest",
    },
    messages: {
      type: [conversationMessageSchema],
      default: [],
    },
    expires_at: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  },
  {
    timestamps: true,
    collection: "rag_conversations",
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

ragConversationSchema.virtual("id").get(function () {
  return this._id;
});

// Auto-expire conversation memory after 7 days of inactivity
ragConversationSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });

const RagConversation =
  mongoose.models.RagConversation ||
  mongoose.model("RagConversation", ragConversationSchema);

export default RagConversation;
