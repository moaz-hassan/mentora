import express from "express";
import * as cloudinaryController from "../../controllers/media/cloudinary.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { uploadLimiter } from "../../rate-limiters/api.limiter.js";

const router = express.Router();

router.post(
  "/video-signature",
  authenticate,
  authorize("instructor", "admin"),
  uploadLimiter,
  cloudinaryController.getVideoUploadSignature
);

router.post(
  "/image-signature",
  authenticate,
  uploadLimiter,
  cloudinaryController.getImageUploadSignature
);

router.post(
  "/material-signature",
  authenticate,
  authorize("instructor", "admin"),
  uploadLimiter,
  cloudinaryController.getMaterialUploadSignature
);

export default router;
