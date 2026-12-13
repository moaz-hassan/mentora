import express from "express";
import { body } from "express-validator";
import {
  getRagStats,
  listRagGaps,
  resolveRagGap,
  ignoreRagGap,
  draftRagGapAnswer,
  listKnowledgeItems,
  createKnowledgeItem,
  deleteKnowledgeItem,
  triggerFullReindex,
  copilotReviewCourse,
  copilotReviewChapter,
  copilotEvaluateInstructor,
  copilotInvestigateReport,
  copilotExploreOperations,
  copilotStrategistChat,
} from "../../controllers/admin/rag.controller.js";
import { validateResult } from "../../middlewares/validateResult.middleware.js";

const router = express.Router();

const resolveGapValidator = [
  body("answer").trim().isLength({ min: 5, max: 6000 }).withMessage("Answer must be between 5 and 6000 characters"),
  body("title").optional().trim().isLength({ max: 240 }),
  body("category").optional().trim().isLength({ max: 80 }),
];

const createKnowledgeValidator = [
  body("title").trim().isLength({ min: 3, max: 240 }).withMessage("Title is required (3-240 chars)"),
  body("content").trim().isLength({ min: 10, max: 10000 }).withMessage("Content is required (10-10000 chars)"),
  body("category").optional().trim().isLength({ max: 80 }),
  body("source_type").optional().isIn(["faq", "policy", "guide", "admin_answer"]),
];

const exploreOpsValidator = [
  body("scope").optional().isIn(["analytics", "logs"]).withMessage("scope must be analytics or logs"),
  body("question").trim().isLength({ min: 3, max: 1000 }).withMessage("Question must be between 3 and 1000 characters"),
];

router.get("/stats", getRagStats);
router.get("/gaps", listRagGaps);
router.post("/gaps/:id/resolve", resolveGapValidator, validateResult, resolveRagGap);
router.post("/gaps/:id/draft", draftRagGapAnswer);
router.patch("/gaps/:id/ignore", ignoreRagGap);

router.get("/knowledge", listKnowledgeItems);
router.post("/knowledge", createKnowledgeValidator, validateResult, createKnowledgeItem);
router.delete("/knowledge/:id", deleteKnowledgeItem);

router.post("/reindex", triggerFullReindex);

// On-Demand Admin AI Copilot (triggered strictly by explicit Admin button clicks)
router.post("/copilot/review-course/:courseId", copilotReviewCourse);
router.post("/copilot/review-chapter/:chapterId", copilotReviewChapter);
router.post("/copilot/evaluate-instructor/:targetId", copilotEvaluateInstructor);
router.post("/copilot/investigate-report/:reportId", copilotInvestigateReport);
const strategistChatValidator = [
  body("message").trim().isLength({ min: 1, max: 3000 }).withMessage("Message must be between 1 and 3000 characters"),
  body("conversationId").optional({ nullable: true }).isString(),
  body("currentPage").optional().isString().isLength({ max: 200 }),
];

router.post("/copilot/explore-ops", exploreOpsValidator, validateResult, copilotExploreOperations);
router.post("/copilot/chat", strategistChatValidator, validateResult, copilotStrategistChat);

export default router;
