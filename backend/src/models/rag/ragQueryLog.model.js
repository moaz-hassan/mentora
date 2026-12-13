import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const ragQueryLogSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => uuidv4(),
    },
    question: {
      type: String,
      required: true,
      trim: true,
    },
    normalized_question: {
      type: String,
      required: true,
      index: true,
    },
    hit_count: {
      type: Number,
      default: 1,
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
    page: {
      type: String,
      default: "/",
    },
    top_score: {
      type: Number,
      default: 0,
    },
    retrieved_sources: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    ai_response: {
      type: String,
      default: "",
    },
    gap_reason: {
      type: String,
      enum: ["none", "no_match", "low_confidence", "llm_uncertain", "user_thumbs_down"],
      default: "none",
      index: true,
    },
    is_gap: {
      type: Boolean,
      default: false,
      index: true,
    },
    feedback: {
      type: String,
      enum: ["up", "down", null],
      default: null,
    },
    status: {
      type: String,
      enum: ["open", "resolved", "ignored"],
      default: "open",
      index: true,
    },
    admin_answer: {
      type: String,
      default: "",
    },
    knowledge_item_id: {
      type: String,
      ref: "RagKnowledgeItem",
      default: null,
    },
    resolved_by: {
      type: String,
      ref: "User",
      default: null,
    },
    resolved_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "rag_query_logs",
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

ragQueryLogSchema.virtual("id").get(function () {
  return this._id;
});

ragQueryLogSchema.index({ is_gap: 1, status: 1, hit_count: -1, updatedAt: -1 });

const RagQueryLog =
  mongoose.models.RagQueryLog || mongoose.model("RagQueryLog", ragQueryLogSchema);

export default RagQueryLog;
