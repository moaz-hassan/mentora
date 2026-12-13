import ragRepository from "../../repositories/rag/rag.repository.js";
import qdrantService from "../rag/qdrant.service.js";
import ragIngestionService from "../rag/ragIngestion.service.js";

class RagAdminService {
  async getStats() {
    const [dbStats, qdrantStats] = await Promise.all([
      ragRepository.getGapStats(),
      qdrantService.getCollectionStats(),
    ]);

    return {
      ...dbStats,
      qdrant: qdrantStats,
    };
  }

  async listGaps({ status = "open", search = "", page = 1, limit = 20 } = {}) {
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const { items, total } = await ragRepository.findGapLogs({
      status,
      search,
      skip,
      limit: limitNum,
    });

    return {
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  }

  /**
   * Resolve an unanswered/flagged question by creating a verified Q&A knowledge item
   * and immediately embedding it into Qdrant so future users get the answer!
   */
  async resolveGap({ gapId, title, answer, category = "faq", adminId }) {
    const gap = await ragRepository.findQueryLogById(gapId);
    if (!gap) {
      const err = new Error("Gap log not found");
      err.statusCode = 404;
      throw err;
    }

    const knowledgeTitle = (title && title.trim()) || gap.question;
    const formattedContent = `## Question\n${gap.question}\n\n## Official Answer\n${answer.trim()}`;

    const item = await ragRepository.createKnowledgeItem({
      title: knowledgeTitle,
      content: formattedContent,
      category: category || "faq",
      source_type: "admin_answer",
      visibility: "public",
      is_active: true,
      created_by: adminId || null,
    });

    let indexed = false;
    let indexError = null;
    try {
      await ragIngestionService.indexKnowledgeItem(item);
      indexed = true;
    } catch (err) {
      indexError = err.message;
    }

    const updatedGap = await ragRepository.updateQueryLogById(gapId, {
      status: "resolved",
      admin_answer: answer.trim(),
      knowledge_item_id: item.id || item._id,
      resolved_by: adminId || null,
      resolved_at: new Date(),
    });

    return {
      gap: updatedGap,
      knowledgeItem: item,
      indexed,
      indexError,
    };
  }

  async ignoreGap({ gapId, adminId }) {
    const gap = await ragRepository.findQueryLogById(gapId);
    if (!gap) {
      const err = new Error("Gap log not found");
      err.statusCode = 404;
      throw err;
    }

    return await ragRepository.updateQueryLogById(gapId, {
      status: "ignored",
      resolved_by: adminId || null,
      resolved_at: new Date(),
    });
  }

  async listKnowledgeItems({ page = 1, limit = 30 } = {}) {
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 30));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      ragRepository.findKnowledgeItems({}, { skip, limit: limitNum }),
      ragRepository.countKnowledgeItems({}),
    ]);

    return {
      items,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  }

  async createKnowledgeItem({ title, content, category = "faq", source_type = "faq", adminId }) {
    const item = await ragRepository.createKnowledgeItem({
      title: title.trim(),
      content: content.trim(),
      category: category || "faq",
      source_type,
      visibility: "public",
      is_active: true,
      created_by: adminId || null,
    });

    let indexed = false;
    let indexError = null;
    try {
      await ragIngestionService.indexKnowledgeItem(item);
      indexed = true;
    } catch (err) {
      indexError = err.message;
    }

    return { item, indexed, indexError };
  }

  async deleteKnowledgeItem(id) {
    const existing = await ragRepository.findKnowledgeItemById(id);
    if (!existing) {
      const err = new Error("Knowledge item not found");
      err.statusCode = 404;
      throw err;
    }

    try {
      await ragIngestionService.deleteKnowledgeItemVectors(id);
    } catch {
      // Qdrant may be offline; still remove from MongoDB
    }

    await ragRepository.deleteKnowledgeItemById(id);
    return { deleted: true, id };
  }

  async triggerFullReindex() {
    return await ragIngestionService.fullReindex();
  }
}

export default new RagAdminService();
