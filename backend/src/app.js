import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import http from "http";
import { Server } from "socket.io";
import mongoose from "mongoose";
import { isRedisAvailable } from "./caching/redis.util.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import { authenticate, authorize } from "./middlewares/auth.middleware.js";
import { generalLimiter } from "./rate-limiters/general.limiter.js";
import auditLogMiddleware from "./middlewares/auditLog.middleware.js";
import authRoutes from "./routes/auth/auth.routes.js";
import courseRoutes from "./routes/courses/course.routes.js";
import instructorRoutes from "./routes/instructor.routes.js";
import chapterRoutes from "./routes/courses/chapter.routes.js";
import lessonRoutes from "./routes/courses/lesson.routes.js";
import lessonMaterialRoutes from "./routes/courses/lessonMaterial.routes.js";
import quizRoutes from "./routes/courses/quiz.routes.js";
import reviewRoutes from "./routes/courses/review.routes.js";
import enrollmentRoutes from "./routes/courses/enrollment.routes.js";
import categoryRoutes from "./routes/categories/category.routes.js";
import subCategoryRoutes from "./routes/categories/subCategory.routes.js";
import userRoutes from "./routes/users/user.routes.js";
import profileRoutes from "./routes/users/profile.routes.js";
import certificateRoutes from "./routes/users/certificate.routes.js";
import paymentRoutes from "./routes/payments/payment.routes.js";
import couponRoutes from "./routes/courses/coupon.routes.js";
import chatRoutes from "./routes/communication/chat.routes.js";
import notificationRoutes from "./routes/communication/notification.routes.js";
import cloudinaryRoutes from "./routes/media/cloudinary.routes.js";
import materialUploadRoutes from "./routes/media/materialUpload.routes.js";
import aiRoutes from "./routes/ai/ai.routes.js";
import reportRoutes from "./routes/reports/report.routes.js";
import adminAnalyticsRoutes from "./routes/admin/analytics.routes.js";
import adminCategoriesRoutes from "./routes/admin/categories.routes.js";
import adminCouponsRoutes from "./routes/admin/coupons.routes.js";
import adminCoursesRoutes from "./routes/admin/courses.routes.js";
import adminFinancialRoutes from "./routes/admin/financial.routes.js";
import adminInstructorsRoutes from "./routes/admin/instructors.routes.js";
import adminLogsRoutes from "./routes/admin/logs.routes.js";
import adminNotificationsRoutes from "./routes/admin/notifications.routes.js";
import adminReportsRoutes from "./routes/admin/reports.routes.js";
import adminSettingsRoutes from "./routes/admin/settings.routes.js";
import adminUsersRoutes from "./routes/admin/users.routes.js";
import adminInstructorApplicationsRoutes from "./routes/admin/instructorApplications.routes.js";
import adminPlatformAnalyticsRoutes from "./routes/admin/platform-analytics.routes.js";
import adminRagRoutes from "./routes/admin/rag.routes.js";
import registerRagEventBridge from "./services/rag/ragEventsBridge.js";
import instructorCoursesRoutes from "./routes/instructor/courses.routes.js";
import instructorAnalyticsRoutes from "./routes/instructor/analytics.routes.js";
import { setupChatSocket } from "./sockets/chat.socket.js";

const app = express();

// DP-10 / AUTH-11: honor proxy headers only when explicitly configured
// (numeric hop count, or an express trust-proxy name like "loopback").
const trustProxy = process.env.TRUST_PROXY;
if (trustProxy) {
  app.set("trust proxy", /^\d+$/.test(trustProxy) ? Number(trustProxy) : trustProxy);
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(compression());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(
  express.json({
    limit: "2mb",
    verify: (req, res, buf) => {
      if (req.originalUrl && req.originalUrl.startsWith("/api/payments/webhook")) {
        req.rawBody = buf;
      }
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// Apply general rate limiter to all API routes outside test environment
if (process.env.NODE_ENV !== "test") {
  app.use("/api", generalLimiter);
}

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "LMS API is running",
    version: "1.0.0",
  });
});

app.get("/health/live", (req, res) => {
  res.status(200).json({
    success: true,
    status: "alive",
    uptime: process.uptime(),
  });
});

app.get("/health/ready", (req, res) => {
  const mongoReady = mongoose.connection.readyState === 1;
  const redisReady = isRedisAvailable();
  const healthy = mongoReady;
  res.status(healthy ? 200 : 503).json({
    success: healthy,
    status: healthy ? "ready" : "degraded",
    dependencies: {
      mongodb: mongoReady ? "up" : "down",
      redis: redisReady ? "up" : "degraded",
    },
  });
});

app.use(
  "/api/admin/analytics",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminAnalyticsRoutes
);
app.use(
  "/api/admin/categories",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminCategoriesRoutes
);
app.use(
  "/api/admin/coupons",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminCouponsRoutes
);
app.use(
  "/api/admin/courses",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminCoursesRoutes
);
app.use(
  "/api/admin/financial",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminFinancialRoutes
);
app.use(
  "/api/admin/instructors",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminInstructorsRoutes
);
app.use("/api/admin/logs", authenticate, authorize("admin"), auditLogMiddleware, adminLogsRoutes);

app.use(
  "/api/admin/notifications",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminNotificationsRoutes
);
app.use(
  "/api/admin/reports",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminReportsRoutes
);
app.use(
  "/api/admin/settings",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminSettingsRoutes
);
app.use("/api/admin/users", authenticate, authorize("admin"), auditLogMiddleware, adminUsersRoutes);
app.use(
  "/api/admin/instructor-applications",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminInstructorApplicationsRoutes
);
app.use(
  "/api/admin/platform-analytics",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminPlatformAnalyticsRoutes
);
app.use(
  "/api/admin/rag",
  authenticate,
  authorize("admin"),
  auditLogMiddleware,
  adminRagRoutes
);

registerRagEventBridge();

app.use("/api/instructor/courses", instructorCoursesRoutes);
app.use("/api/instructor/analytics", instructorAnalyticsRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/subcategories", subCategoryRoutes);
app.use("/api/courses", courseRoutes);

app.use("/api/instructor", instructorRoutes);
app.use("/api/chapters", chapterRoutes);
app.use("/api/lessons", lessonRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/cloudinary", cloudinaryRoutes);
app.use("/api/materials", materialUploadRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api", lessonMaterialRoutes);

app.use(notFound);
app.use(errorHandler);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST"],
  },
});

setupChatSocket(io);

export { app, server, io };
export default app;
