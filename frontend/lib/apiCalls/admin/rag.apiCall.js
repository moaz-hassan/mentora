import apiClient, { extractApiError } from "@/lib/apiClient";

const req = async (promise) => {
  try {
    const res = await promise;
    return res.data;
  } catch (err) {
    throw new Error(extractApiError(err, "Request failed"));
  }
};

export const getRagStats = () => req(apiClient.get("/api/admin/rag/stats"));

export const listRagGaps = ({
  status = "open",
  search = "",
  page = 1,
  limit = 20,
} = {}) =>
  req(
    apiClient.get("/api/admin/rag/gaps", {
      params: { status, search, page, limit },
    })
  );

export const resolveRagGap = (id, payload) =>
  req(apiClient.post(`/api/admin/rag/gaps/${id}/resolve`, payload));

export const ignoreRagGap = (id) =>
  req(apiClient.patch(`/api/admin/rag/gaps/${id}/ignore`));

export const listKnowledgeItems = ({ page = 1, limit = 30 } = {}) =>
  req(apiClient.get("/api/admin/rag/knowledge", { params: { page, limit } }));

export const createKnowledgeItem = (payload) =>
  req(apiClient.post("/api/admin/rag/knowledge", payload));

export const deleteKnowledgeItem = (id) =>
  req(apiClient.delete(`/api/admin/rag/knowledge/${id}`));

export const triggerRagReindex = () =>
  req(apiClient.post("/api/admin/rag/reindex"));

export const draftRagGapAnswer = (gapId) =>
  req(apiClient.post(`/api/admin/rag/gaps/${gapId}/draft`));

export const copilotReviewCourse = (courseId) =>
  req(apiClient.post(`/api/admin/rag/copilot/review-course/${courseId}`));

export const copilotReviewChapter = (chapterId) =>
  req(apiClient.post(`/api/admin/rag/copilot/review-chapter/${chapterId}`));

export const copilotEvaluateInstructor = (targetId) =>
  req(apiClient.post(`/api/admin/rag/copilot/evaluate-instructor/${targetId}`));

export const copilotInvestigateReport = (reportId) =>
  req(apiClient.post(`/api/admin/rag/copilot/investigate-report/${reportId}`));

export const copilotExploreOperations = ({ scope = "analytics", question }) =>
  req(apiClient.post("/api/admin/rag/copilot/explore-ops", { scope, question }));

export const copilotAdminChat = ({
  message,
  conversationId = null,
  currentPage = "/dashboard/admin",
}) =>
  req(
    apiClient.post("/api/admin/rag/copilot/chat", {
      message,
      conversationId,
      currentPage,
    })
  );
