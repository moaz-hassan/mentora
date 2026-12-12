import express from "express";
import * as userController from "../../controllers/users/user.controller.js";
import * as instructorApplicationController from "../../controllers/users/instructorApplication.controller.js";
import {
  listUsersValidator,
  updateUserValidator,
  userIdValidator,
} from "../../validators/users/user.validator.js";
import { submitInstructorApplicationValidator } from "../../validators/users/instructorApplication.validator.js";
import { validateResult } from "../../middlewares/validateResult.middleware.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";

const router = express.Router();

// Admin surface — canonical fields, whitelist, pagination + real total (DP-11).
// (POST / — admin create-user — was REMOVED per DP-03.)
router.get("/", authenticate, authorize("admin"), listUsersValidator, validateResult, userController.getAllUsers);

// DP-07: user records are admin-only.
router.get("/:id", authenticate, authorize("admin"), userIdValidator, validateResult, userController.getUserById);

router.put("/:id", authenticate, authorize("admin"), updateUserValidator, validateResult, userController.updateUser);

// DP-08: soft delete with self/last-admin guards.
router.delete("/:id", authenticate, authorize("admin"), userIdValidator, validateResult, userController.deleteUser);

// DP-12: the old instant upgrade now submits an application for admin review.
router.post(
  "/become-instructor",
  authenticate,
  authorize("student"),
  submitInstructorApplicationValidator,
  validateResult,
  instructorApplicationController.submit
);

export default router;
