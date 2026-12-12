import express from "express";
import multer from "multer";
import path from "path";
import { uploadMaterial } from "../../controllers/media/materialUpload.controller.js";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { handleMulterError } from "../../middlewares/upload.middleware.js";
import { uploadLimiter } from "../../rate-limiters/api.limiter.js";

const router = express.Router();

const ALLOWED_EXTENSIONS = new Set([
  ".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx",
  ".txt", ".md", ".csv", ".zip", ".png", ".jpg", ".jpeg", ".webp",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50 MB cap
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      const err = new Error(`Unsupported file extension: ${ext || "unknown"}`);
      err.statusCode = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

router.use(authenticate, authorize("instructor", "admin"));

router.post("/upload", uploadLimiter, upload.single("file"), handleMulterError, uploadMaterial);

export default router;
