import ragAdminService from "../../services/admin/ragAdmin.service.js";
import ragAdminCopilotService from "../../services/admin/ragAdminCopilot.service.js";

export const getRagStats = async (req, res, next) => {
  try {
    const data = await ragAdminService.getStats();
    res.status(200).json({
      success: true,
      message: "RAG stats retrieved",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const listRagGaps = async (req, res, next) => {
  try {
    const { status = "open", search = "", page = 1, limit = 20 } = req.query;
    const data = await ragAdminService.listGaps({ status, search, page, limit });
    res.status(200).json({
      success: true,
      message: "RAG unanswered gaps retrieved",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const resolveRagGap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, answer, category } = req.body;
    const data = await ragAdminService.resolveGap({
      gapId: id,
      title,
      answer,
      category,
      adminId: req.user?.id,
    });
    res.status(200).json({
      success: true,
      message: data.indexed
        ? "Gap resolved and indexed into AI Knowledge Base"
        : "Gap resolved and saved (indexing pending Qdrant connection)",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const ignoreRagGap = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await ragAdminService.ignoreGap({
      gapId: id,
      adminId: req.user?.id,
    });
    res.status(200).json({
      success: true,
      message: "Gap marked as ignored",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const listKnowledgeItems = async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const data = await ragAdminService.listKnowledgeItems({ page, limit });
    res.status(200).json({
      success: true,
      message: "Knowledge items retrieved",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const createKnowledgeItem = async (req, res, next) => {
  try {
    const { title, content, category, source_type } = req.body;
    const data = await ragAdminService.createKnowledgeItem({
      title,
      content,
      category,
      source_type,
      adminId: req.user?.id,
    });
    res.status(201).json({
      success: true,
      message: data.indexed
        ? "Knowledge item added and indexed into Qdrant"
        : "Knowledge item saved (indexing pending Qdrant connection)",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteKnowledgeItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const data = await ragAdminService.deleteKnowledgeItem(id);
    res.status(200).json({
      success: true,
      message: "Knowledge item deleted",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const triggerFullReindex = async (req, res, next) => {
  try {
    const data = await ragAdminService.triggerFullReindex();
    res.status(200).json({
      success: true,
      message: "Full RAG re-indexing completed",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// ---- Phase 4: On-Demand Admin AI Copilot Endpoints ----

export const draftRagGapAnswer = async (req, res, next) => {
  try {
    const data = await ragAdminCopilotService.draftGapAnswer(req.params.id);
    res.status(200).json({
      success: true,
      message: "AI draft answer generated",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const copilotReviewCourse = async (req, res, next) => {
  try {
    const data = await ragAdminCopilotService.reviewCourse(req.params.courseId);
    res.status(200).json({
      success: true,
      message: "Course AI review brief generated",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const copilotReviewChapter = async (req, res, next) => {
  try {
    const data = await ragAdminCopilotService.reviewChapter(req.params.chapterId);
    res.status(200).json({
      success: true,
      message: "Chapter AI review brief generated",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const copilotEvaluateInstructor = async (req, res, next) => {
  try {
    const data = await ragAdminCopilotService.evaluateInstructor(req.params.targetId);
    res.status(200).json({
      success: true,
      message: "Instructor AI evaluation generated",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const copilotInvestigateReport = async (req, res, next) => {
  try {
    const data = await ragAdminCopilotService.investigateReport(req.params.reportId);
    res.status(200).json({
      success: true,
      message: "Report AI investigation brief generated",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const copilotExploreOperations = async (req, res, next) => {
  try {
    const { scope = "analytics", question } = req.body;
    const data = await ragAdminCopilotService.exploreOperations({ scope, question });
    res.status(200).json({
      success: true,
      message: "Operations AI briefing generated",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const copilotStrategistChat = async (req, res, next) => {
  try {
    const { message, conversationId = null, currentPage = "/dashboard/admin" } = req.body;
    const data = await ragAdminCopilotService.strategistChat({
      adminUser: req.user,
      message,
      conversationId,
      currentPage,
    });
    res.status(200).json({
      success: true,
      message: "Admin Strategist reply generated",
      data,
    });
  } catch (error) {
    next(error);
  }
};
