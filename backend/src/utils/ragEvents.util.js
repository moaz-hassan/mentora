/**
 * Future RAG System Compatibility Hook (Phase 8).
 * Services call `emitContentChange(...)` whenever a course, lesson, or material
 * is created, updated, published, or deleted. Currently a zero-overhead no-op
 * until `RAG_INDEXING_ENABLED=true` is activated in Phase 8.
 */
import { stripHTML, computeContentHash } from "./sanitize.util.js";

const subscribers = new Set();

export const subscribeContentChange = (handler) => {
  subscribers.add(handler);
  return () => subscribers.delete(handler);
};

export const prepareRagFields = (rawHtmlOrText = "") => {
  const plain_text = stripHTML(rawHtmlOrText);
  const content_hash = computeContentHash(plain_text);
  return { plain_text, content_hash };
};

export const emitContentChange = async ({
  action, // "upsert" | "delete"
  sourceType, // "course" | "lesson" | "material"
  sourceId,
  courseId,
  contentHash = "",
}) => {
  if (process.env.RAG_INDEXING_ENABLED !== "true" && subscribers.size === 0) {
    return;
  }

  const event = {
    action,
    sourceType,
    sourceId,
    courseId,
    contentHash,
    timestamp: new Date().toISOString(),
  };

  for (const handler of subscribers) {
    try {
      await handler(event);
    } catch (error) {
      console.error("RAG content event subscriber error:", error.message);
    }
  }
};

export default { prepareRagFields, emitContentChange, subscribeContentChange };
