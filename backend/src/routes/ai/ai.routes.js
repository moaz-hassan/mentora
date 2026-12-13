import express from "express";
import { body } from "express-validator";
import {
  chat,
  submitChatFeedback,
  tutorChat,
  transcribeLesson,
  copilotGenerateQuiz,
  copilotSummarizeLesson,
  copilotImproveCourse,
  analyze,
  suggest,
  getExamples,
} from "../../controllers/ai/ai.controller.js";
import {
  authenticate,
  authorize,
  optionalAuth,
} from "../../middlewares/auth.middleware.js";
import { validateResult } from "../../middlewares/validateResult.middleware.js";
import { createResourceLimiter } from "../../rate-limiters/api.limiter.js";

const router = express.Router();

const aiChatValidator = [
  body("message")
    .trim()
    .isLength({ min: 1, max: 4000 })
    .withMessage("Message is required (max 4000 chars)"),
  body("conversationId").optional({ nullable: true }).isString().isLength({ max: 100 }),
];

const aiFeedbackValidator = [
  body("logId").trim().notEmpty().withMessage("logId is required"),
  body("feedback").isIn(["up", "down"]).withMessage("feedback must be 'up' or 'down'"),
];

const aiTutorValidator = [
  body("courseId").trim().notEmpty().withMessage("courseId is required"),
  body("message")
    .trim()
    .isLength({ min: 1, max: 4000 })
    .withMessage("Message is required (max 4000 chars)"),
  body("lessonId").optional({ nullable: true }).isString(),
  body("mode").optional().isIn(["qa", "summarize"]),
  body("conversationId").optional({ nullable: true }).isString().isLength({ max: 100 }),
];

const copilotQuizValidator = [
  body("courseId").trim().notEmpty().withMessage("courseId is required"),
  body("chapterId").trim().notEmpty().withMessage("chapterId is required"),
  body("questionCount").optional().isInt({ min: 2, max: 10 }),
  body("difficulty").optional().isIn(["easy", "medium", "hard"]),
];

const copilotLessonValidator = [
  body("courseId").trim().notEmpty().withMessage("courseId is required"),
  body("lessonId").trim().notEmpty().withMessage("lessonId is required"),
];

const copilotCourseValidator = [
  body("courseId").trim().notEmpty().withMessage("courseId is required"),
];

const aiContentValidator = [
  body("content").optional().isString().isLength({ max: 20000 }),
  body("text").optional().isString().isLength({ max: 20000 }),
];

// Public + context-aware RAG Advisor (guests and logged-in users)
router.post(
  "/chat",
  optionalAuth,
  createResourceLimiter,
  aiChatValidator,
  validateResult,
  chat
);

router.post(
  "/chat/feedback",
  optionalAuth,
  createResourceLimiter,
  aiFeedbackValidator,
  validateResult,
  submitChatFeedback
);

// Phase 2: RBAC-gated In-Course AI Study Tutor (enrolled student, course instructor, or admin only)
router.post(
  "/tutor/chat",
  authenticate,
  createResourceLimiter,
  aiTutorValidator,
  validateResult,
  tutorChat
);

// Phase 2: Free local faster-whisper transcription for a lesson video
router.post(
  "/tutor/transcribe/:lessonId",
  authenticate,
  authorize("instructor", "admin"),
  createResourceLimiter,
  transcribeLesson
);

// Phase 3: Instructor AI Copilot (Quiz Drafts, Lesson Summaries, Course Polish)
router.post(
  "/copilot/generate-quiz",
  authenticate,
  authorize("instructor", "admin"),
  createResourceLimiter,
  copilotQuizValidator,
  validateResult,
  copilotGenerateQuiz
);

router.post(
  "/copilot/summarize-lesson",
  authenticate,
  authorize("instructor", "admin"),
  createResourceLimiter,
  copilotLessonValidator,
  validateResult,
  copilotSummarizeLesson
);

router.post(
  "/copilot/improve-course",
  authenticate,
  authorize("instructor", "admin"),
  createResourceLimiter,
  copilotCourseValidator,
  validateResult,
  copilotImproveCourse
);

router.get("/examples", optionalAuth, getExamples);

router.post(
  "/analyze",
  authenticate,
  authorize("instructor", "admin"),
  createResourceLimiter,
  aiContentValidator,
  validateResult,
  analyze
);

router.post(
  "/suggest",
  authenticate,
  authorize("instructor", "admin"),
  createResourceLimiter,
  aiContentValidator,
  validateResult,
  suggest
);

export default router;
