
import express from "express";
import * as userController from "../../controllers/users/user.controller.js";
import { userIdValidator } from "../../validators/users/user.validator.js";
import { validateResult } from "../../middlewares/validateResult.middleware.js";

const router = express.Router();

router.patch("/:id/status", userIdValidator, validateResult, userController.toggleUserStatus);

export default router;
