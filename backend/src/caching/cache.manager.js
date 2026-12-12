import { getRedisClient, isRedisAvailable } from "./redis.util.js";

/**
 * Generates a cache key scoped by user role/id when authenticated,
 * preventing cross-user cache leaks if mounted on private endpoints.
 */
export const generateKey = (req) => {
  const scope = req.user ? `u:${req.user.id}:${req.user.role}` : "public";
  return `${scope}:${req.method}:${req.originalUrl}`;
};

export const getFromCache = async (req) => {
  if (!isRedisAvailable()) return null;

  const redis = getRedisClient();
  if (!redis) return null;

  try {
    const key = generateKey(req);
    const cachedData = await redis.get(key);
    return cachedData ? JSON.parse(cachedData) : null;
  } catch (error) {
    console.warn(`Cache get error for ${req.originalUrl}:`, error.message);
    return null;
  }
};

export const setToCache = async (req, data, ttl = 300) => {
  if (!isRedisAvailable()) return;

  const redis = getRedisClient();
  if (!redis) return;

  try {
    const key = generateKey(req);
    await redis.setex(key, ttl, JSON.stringify(data));
  } catch (error) {
    console.warn(`Cache set error for ${req.originalUrl}:`, error.message);
  }
};

export const deleteFromCache = async (req) => {
  if (!isRedisAvailable()) return;

  const redis = getRedisClient();
  if (!redis) return;

  try {
    const key = generateKey(req);
    await redis.del(key);
  } catch (error) {
    console.warn(`Cache delete error for ${req.originalUrl}:`, error.message);
  }
};

/**
 * Non-blocking pattern invalidation using Redis SCAN + UNLINK (never uses blocking KEYS).
 */
export const invalidateCache = async (pattern) => {
  if (!isRedisAvailable()) return;

  const redis = getRedisClient();
  if (!redis) return;

  try {
    let cursor = "0";
    do {
      const [nextCursor, keys] = await redis.scan(cursor, "MATCH", pattern, "COUNT", 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        await redis.unlink(...keys);
      }
    } while (cursor !== "0");
  } catch (error) {
    console.warn(`Cache invalidate error for pattern ${pattern}:`, error.message);
  }
};
