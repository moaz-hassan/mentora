import crypto from "crypto";
import tokenRepository from "../../repositories/auth/token.repository.js";
import generateVerificationCode from "../../utils/generateVerificationCode.js";
import { createError } from "../../utils/appError.js";

/** DP-06: failed verification attempts cap before the token is burned. */
export const MAX_ATTEMPTS = 5;

/** DP-06: verify 24h / reset 30m (matches the email copy). */
export const TOKEN_TTL_MS = {
  "verify-email": 24 * 60 * 60 * 1000,
  "reset-password": 30 * 60 * 1000,
};

const sha256 = (value) =>
  crypto.createHash("sha256").update(String(value)).digest("hex");

const safeHashEqual = (a, b) => {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const invalidToken = () =>
  createError("Invalid or expired token", 400, "INVALID_TOKEN");

/**
 * Issue the single active token for (email, purpose).
 * Previous tokens for the same purpose are deleted first (one active token).
 * Returns the RAW 6-digit code — only its sha256 is persisted.
 */
export const issueToken = async (email, purpose) => {
  await tokenRepository.deleteByEmailAndPurpose(email, purpose);

  const rawToken = generateVerificationCode();
  await tokenRepository.create({
    email,
    token_hash: sha256(rawToken),
    attempts: 0,
    purpose,
    expires_at: new Date(Date.now() + TOKEN_TTL_MS[purpose]),
  });

  return rawToken;
};

export const getActiveToken = (email, purpose) =>
  tokenRepository.findActive(email, purpose);

/**
 * Validate + consume a raw token.
 * - unknown/expired token → 400 INVALID_TOKEN
 * - hash mismatch → increment attempts; at MAX_ATTEMPTS the token is burned
 * - success → token deleted (single-use), returns true
 */
export const consumeToken = async (email, purpose, rawToken) => {
  const record = await getActiveToken(email, purpose);

  if (!record) {
    throw invalidToken();
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    await tokenRepository.deleteById(record.id);
    throw invalidToken();
  }

  if (!safeHashEqual(record.token_hash, sha256(rawToken))) {
    const updated = await tokenRepository.incrementAttempts(record.id);
    if (updated && updated.attempts >= MAX_ATTEMPTS) {
      await tokenRepository.deleteById(record.id);
    }
    throw invalidToken();
  }

  await tokenRepository.deleteById(record.id);
  return true;
};

export default { issueToken, getActiveToken, consumeToken, MAX_ATTEMPTS, TOKEN_TTL_MS };
