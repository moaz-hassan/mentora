import express from "express";
import * as authController from "../../controllers/auth/auth.controller.js";
import {
  registerValidator,
  loginValidator,
  verifyEmailValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  changePasswordValidator,
  resendVerificationValidator,
} from "../../validators/auth/auth.validator.js";
import { validateResult } from "../../middlewares/validateResult.middleware.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import {
  loginLimiter,
  registerLimiter,
  passwordResetLimiter,
  verifyEmailLimiter,
  resendVerificationLimiter,
  changePasswordLimiter,
} from "../../rate-limiters/auth.limiter.js";

const router = express.Router();

router.post(
  "/register",
  registerLimiter,
  registerValidator,
  validateResult,
  authController.register
);
router.post(
  "/login",
  loginLimiter,
  loginValidator,
  validateResult,
  authController.login
);
router.post(
  "/verify-email",
  verifyEmailLimiter,
  verifyEmailValidator,
  validateResult,
  authController.verifyEmail
);
router.post(
  "/forgot-password",
  passwordResetLimiter,
  forgotPasswordValidator,
  validateResult,
  authController.forgotPassword
);
router.post(
  "/reset-password",
  passwordResetLimiter,
  resetPasswordValidator,
  validateResult,
  authController.resetPassword
);
// DP-16: public resend (rate-limited, enumeration-safe).
router.post(
  "/resend-verification",
  resendVerificationLimiter,
  resendVerificationValidator,
  validateResult,
  authController.resendVerification
);

router.get("/me", authenticate, authController.getMe);

router.post(
  "/change-password",
  authenticate,
  changePasswordLimiter,
  changePasswordValidator,
  validateResult,
  authController.changePassword
);

// DP-04: log-out-all (bumps token_version, every issued JWT dies).
router.post("/logout-all", authenticate, authController.logoutAll);

export default router;
