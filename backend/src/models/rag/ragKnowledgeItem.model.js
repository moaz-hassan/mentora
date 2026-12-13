import mongoose from "mongoose";
import { v4 as uuidv4 } from "uuid";

const ragKnowledgeItemSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      default: () => uuidv4(),
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: "general",
      trim: true,
      index: true,
    },
    source_type: {
      type: String,
      enum: ["faq", "policy", "guide", "admin_answer"],
      default: "faq",
      index: true,
    },
    visibility: {
      type: String,
      enum: ["public", "enrolled", "admin"],
      default: "public",
      index: true,
    },
    course_id: {
      type: String,
      ref: "Course",
      default: null,
      index: true,
    },
    content_hash: {
      type: String,
      default: "",
    },
    is_active: {
      type: Boolean,
      default: true,
      index: true,
    },
    created_by: {
      type: String,
      ref: "User",
      default: null,
    },
    last_indexed_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: "rag_knowledge_items",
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

ragKnowledgeItemSchema.virtual("id").get(function () {
  return this._id;
});

const RagKnowledgeItem =
  mongoose.models.RagKnowledgeItem ||
  mongoose.model("RagKnowledgeItem", ragKnowledgeItemSchema);

export default RagKnowledgeItem;
