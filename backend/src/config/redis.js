import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const REDIS_HOST = process.env.REDIS_HOST || "127.0.0.1";
const REDIS_PORT = Number(process.env.REDIS_PORT) || 6379;

const redisClient = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  password: process.env.REDIS_PASSWORD || undefined,
  lazyConnect: process.env.NODE_ENV === "test",
  retryStrategy: (times) => {
    return Math.min(times * 50, 2000);
  },
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
});

redisClient.on("connect", () => {
  console.log("✅ Redis connected");
});

redisClient.on("ready", () => {
  console.log("🚀 Redis is ready to use");
});

redisClient.on("error", (err) => {
  console.error("❌ Redis error:", err.message);
});

async function connectRedis() {
  try {
    await redisClient.ping();
    console.log("🧪 Redis ping OK");
    return redisClient;
  } catch (error) {
    console.error("❌ Redis ping failed:", error.message);
    throw error;
  }
}

async function disconnectRedis() {
  try {
    if (redisClient.status !== "end" && redisClient.status !== "wait") {
      await redisClient.quit();
    }
  } catch (error) {
    console.error("❌ Redis disconnect error:", error.message);
  }
}

export { redisClient, connectRedis, disconnectRedis };