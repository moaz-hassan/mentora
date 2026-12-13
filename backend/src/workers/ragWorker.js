import { ragIndexQueue } from "../config/queue.js";
import ragIngestionService from "../services/rag/ragIngestion.service.js";
import ragRepository from "../repositories/rag/rag.repository.js";

ragIndexQueue.process(2, async (job) => {
  const { action, sourceType, sourceId, courseId } = job.data || {};

  if (sourceType === "course" || sourceType === "lesson" || sourceType === "material") {
    const targetCourseId = courseId || sourceId;
    if (!targetCourseId) return { skipped: true };

    if (action === "delete" && sourceType === "course") {
      return await ragIngestionService.deleteCourseVectors(targetCourseId);
    }
    const pub = await ragIngestionService.syncCourse(targetCourseId);
    const priv = await ragIngestionService.indexCoursePrivateContent(targetCourseId);
    return { pub, priv };
  }

  if (sourceType === "lesson_transcribe" && sourceId) {
    return await ragIngestionService.transcribeAndIndexLesson(sourceId);
  }

  if (sourceType === "knowledge_item") {
    if (action === "delete") {
      return await ragIngestionService.deleteKnowledgeItemVectors(sourceId);
    }
    const item = await ragRepository.findKnowledgeItemById(sourceId);
    if (!item) return { skipped: true };
    return await ragIngestionService.indexKnowledgeItem(item);
  }

  if (sourceType === "full_reindex") {
    return await ragIngestionService.fullReindex();
  }

  return { skipped: true };
});

console.log("✅ RAG Index Worker ready");
export default ragIndexQueue;
