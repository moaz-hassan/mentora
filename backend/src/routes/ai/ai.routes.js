import express from "express";
import { body } from "express-validator";
import { chat, analyze, suggest, getExamples } from "../../controllers/ai/ai.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { validateResult } from "../../middlewares/validateResult.middleware.js";
import { createResourceLimiter } from "../../rate-limiters/api.limiter.js";

const router = express.Router();

const aiChatValidator = [
  body("message").trim().isLength({ min: 1, max: 4000 }).withMessage("Message is required (max 4000 chars)"),
];

const aiContentValidator = [
  body("content").optional().isString().isLength({ max: 20000 }),
  body("text").optional().isString().isLength({ max: 20000 }),
];

router.post("/chat", authenticate, createResourceLimiter, aiChatValidator, validateResult, chat);
router.get("/examples", authenticate, getExamples);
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
