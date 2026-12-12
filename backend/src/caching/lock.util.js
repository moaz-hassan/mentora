import crypto from "crypto";
import { getRedisClient, isRedisAvailable } from "./redis.util.js";

const RELEASE_LUA = `
if redis.call("get", KEYS[1]) == ARGV[1] then
  return redis.call("del", KEYS[1])
else
  return 0
end
`;

/**
 * Execute `workFn` only if this instance acquires the distributed Redis lock.
 * Prevents duplicate execution across multi-instance deployments (crons/schedulers).
 */
export const withDistributedLock = async (lockKey, ttlSeconds, workFn) => {
  if (!isRedisAvailable()) {
    // Single-instance fallback if Redis is unavailable in local dev
    return await workFn();
  }

  const redis = getRedisClient();
  const token = crypto.randomUUID();
  const acquired = await redis.set(`lock:${lockKey}`, token, "EX", ttlSeconds, "NX");

  if (!acquired) {
    return null;
  }

  try {
    return await workFn();
  } finally {
    try {
      await redis.eval(RELEASE_LUA, 1, `lock:${lockKey}`, token);
    } catch (err) {
      console.warn(`Failed to release lock ${lockKey}:`, err.message);
    }
  }
};

export default { withDistributedLock };
