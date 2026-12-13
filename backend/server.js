import "dotenv/config";
import { connectDB, mongoose } from "./src/config/db.js";
import { validateEnv } from "./src/config/env.js";
import { connectRedis, disconnectRedis } from "./src/config/redis.js";
import { closeQueues } from "./src/config/queue.js";
import { server, io } from "./src/app.js";
import { initCronJobs } from "./src/cron/init.cron.js";

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    // 0. DP-02: refuse to start on an invalid environment (JWT_SECRET required)
    validateEnv();

    // 1. Establish database connection (MongoDB)
    await connectDB();

    // 2. Establish Redis connection (non-fatal at boot; queues retry lazily)
    connectRedis().catch((error) => {
      console.error(
        "❌ Redis connection failed at boot (queues will retry lazily):",
        error.message
      );
    });

    // 2b. Start embedded Bull workers by default so emails, notifications, logs,
    // and RAG auto-indexing run out-of-the-box without requiring a second process.
    // Set EMBEDDED_WORKERS=false in multi-container deployments running `npm run start:workers`.
    if (process.env.EMBEDDED_WORKERS !== "false") {
      await Promise.all([
        import("./src/workers/emailWorker.js"),
        import("./src/workers/loggingWorker.js"),
        import("./src/workers/notificationWorker.js"),
        import("./src/workers/ragWorker.js"),
      ]);
      console.log("✅ Embedded Bull workers initialized (email, logging, notification, rag)");
    }

    // 3. Start HTTP server with Socket.io attached
    server.listen(PORT, () => {
      console.log(`🚀 Mentora API server running on http://localhost:${PORT}`);
      console.log(`📡 Socket.io initialized on port ${PORT}`);

      // 4. Initialize background scheduled cron jobs
      initCronJobs();
    });
  } catch (error) {
    console.error("❌ Fatal startup error:", error.message);
    process.exit(1);
  }
}

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n⚠️ Shutting down server gracefully (${signal})...`);

  const forceTimer = setTimeout(() => {
    console.error("❌ Forced shutdown after timeout.");
    process.exit(1);
  }, 15000);
  forceTimer.unref();

  try {
    await new Promise((resolve) => io.close(() => resolve()));
    await new Promise((resolve) => server.close(() => resolve()));
    await closeQueues();
    await disconnectRedis();
    await mongoose.connection.close();
    console.log("🛑 Server, Socket.io, queues, Redis, and MongoDB closed cleanly.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during shutdown:", error.message);
    process.exit(1);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

bootstrap();
