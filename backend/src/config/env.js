import dotenv from "dotenv";
dotenv.config();

/**
 * DP-02 / FND-01: environment fail-fast.
 *
 * `JWT_SECRET` is the single source of truth for token signing and is
 * REQUIRED — there is no fallback. `validateEnv()` is called on server boot
 * and refuses to start when the secret is missing or too weak.
 */
const MIN_JWT_SECRET_LENGTH = 32;

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    const error = new Error(
      "JWT_SECRET is not configured. Refusing to sign or verify tokens."
    );
    error.statusCode = 500;
    error.code = "CONFIG_ERROR";
    throw error;
  }
  return secret;
};

export const jwtExpiresIn = () => process.env.JWT_EXPIRES_IN || "7d";

export const validateEnv = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret || !secret.trim()) {
    throw new Error(
      "FATAL: JWT_SECRET is not set. Set a strong secret (at least " +
        MIN_JWT_SECRET_LENGTH +
        " characters) in the environment before starting the server."
    );
  }

  if (secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(
      `FATAL: JWT_SECRET must be at least ${MIN_JWT_SECRET_LENGTH} characters long (got ${secret.length}).`
    );
  }

  return {
    JWT_SECRET_LENGTH: secret.length,
    JWT_EXPIRES_IN: jwtExpiresIn(),
  };
};

export default { getJwtSecret, jwtExpiresIn, validateEnv };
