import dotenv from "dotenv";
import { validateEnv } from "../config/env.js";
import { connectDB, mongoose } from "../config/db.js";
import { connectRedis, disconnectRedis } from "../config/redis.js";
import { closeQueues } from "../config/queue.js";

dotenv.config();

let flushLogging = null;

async function bootstrapWorkers() {
  try {
    validateEnv();
    await connectDB();
    await connectRedis();

    const [{ flushLoggingWorker }] = await Promise.all([
      import("./loggingWorker.js"),
      import("./notificationWorker.js"),
      import("./emailWorker.js"),
      import("./ragWorker.js"),
    ]);

    flushLogging = flushLoggingWorker;
    console.log("✅ All workers initialized");
  } catch (error) {
    console.error("❌ Fatal worker startup error:", error.message);
    process.exit(1);
  }
}

let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n⚠️  ${signal} received — shutting down workers gracefully...`);

  const forceTimer = setTimeout(() => {
    console.error("❌ Worker shutdown timed out, forcing exit.");
    process.exit(1);
  }, 15000);
  forceTimer.unref();

  try {
    if (flushLogging) {
      await flushLogging();
    }
    await closeQueues();
    await disconnectRedis();
    await mongoose.connection.close();
    console.log("🛑 Workers shut down cleanly.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during worker shutdown:", error.message);
    process.exit(1);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

bootstrapWorkers();
