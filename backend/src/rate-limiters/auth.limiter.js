import { rateLimit } from "express-rate-limit";

/**
 * Auth rate limiters (DP-10).
 *
 * Maxima are overridable via env (`AUTH_*_MAX`) so the test harness can tune
 * them per suite without weakening production defaults.
 */
const envInt = (name, fallback) => {
  const parsed = parseInt(process.env[name], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const buildLimiter = ({
  windowMs,
  max,
  message,
  skipSuccessfulRequests = false,
}) =>
  rateLimit({
    windowMs,
    limit: max,
    skipSuccessfulRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
        code: "TOO_MANY_REQUESTS",
      });
    },
  });

export const loginLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: envInt("AUTH_LOGIN_MAX", 5),
  skipSuccessfulRequests: true,
  message: "Too many login attempts. Please try again after 15 minutes.",
});

export const registerLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: envInt("AUTH_REGISTER_MAX", 3),
  message: "Too many accounts created. Please try again after an hour.",
});

export const passwordResetLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: envInt("AUTH_RESET_MAX", 3),
  message: "Too many password reset requests. Please try again later.",
});

export const verifyEmailLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: envInt("AUTH_VERIFY_MAX", 10),
  message: "Too many verification attempts. Please try again later.",
});

export const resendVerificationLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: envInt("AUTH_RESEND_MAX", 5),
  message: "Too many verification email requests. Please try again later.",
});

export const changePasswordLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: envInt("AUTH_CHANGE_PASSWORD_MAX", 5),
  message: "Too many password change attempts. Please try again later.",
});
