import { subscribeContentChange } from "../../utils/ragEvents.util.js";
import { addRagIndexJob } from "../../config/queue.js";

let registered = false;

export function registerRagEventBridge() {
  if (registered) return;
  registered = true;

  subscribeContentChange(async (event) => {
    if (process.env.RAG_INDEXING_ENABLED !== "true") {
      return;
    }
    await addRagIndexJob(event);
  });
}

export default registerRagEventBridge;
