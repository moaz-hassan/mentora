import express from "express";
import * as instructorApplicationController from "../../controllers/users/instructorApplication.controller.js";
import {
  listApplicationsValidator,
  applicationIdValidator,
  rejectApplicationValidator,
} from "../../validators/users/instructorApplication.validator.js";
import { validateResult } from "../../middlewares/validateResult.middleware.js";

const router = express.Router();

router.get("/", listApplicationsValidator, validateResult, instructorApplicationController.listApplications);

router.patch("/:id/approve", applicationIdValidator, validateResult, instructorApplicationController.approve);

router.patch("/:id/reject", rejectApplicationValidator, validateResult, instructorApplicationController.reject);

export default router;
