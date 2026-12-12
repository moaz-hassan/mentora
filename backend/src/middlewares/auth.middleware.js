import jwt from "jsonwebtoken";
import userRepository from "../repositories/auth/user.repository.js";
import { getJwtSecret } from "../config/env.js";

/**
 * JWT verification against the live user record.
 * No fallback secret (DP-02), no side effects (DP-03), token_version check (DP-04),
 * and every failure carries a machine-readable `code` (AUTH-27).
 */

const respondError = (res, statusCode, message, code) =>
  res.status(statusCode).json({ success: false, message, code });

const resolveRequestUser = async (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      error: {
        status: 401,
        message: "No token provided. Authorization denied.",
        code: "UNAUTHENTICATED",
      },
    };
  }

  const token = authHeader.split(" ")[1];
  let decoded;

  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch (error) {
    if (error.code === "CONFIG_ERROR") {
      throw error;
    }
    if (error.name === "TokenExpiredError") {
      return {
        error: { status: 401, message: "Token has expired.", code: "TOKEN_EXPIRED" },
      };
    }
    return {
      error: {
        status: 401,
        message: "Invalid token. Authorization denied.",
        code: "INVALID_TOKEN",
      },
    };
  }

  const user = await userRepository.findAuthStateById(decoded.id);
  if (!user) {
    return {
      error: {
        status: 401,
        message: "Invalid token. Authorization denied.",
        code: "INVALID_TOKEN",
      },
    };
  }

  if ((decoded.tv ?? 0) !== (user.token_version ?? 0)) {
    return {
      error: {
        status: 401,
        message: "Your session is no longer valid. Please sign in again.",
        code: "TOKEN_REVOKED",
      },
    };
  }

  return { user };
};

export const authenticate = async (req, res, next) => {
  try {
    const { user, error } = await resolveRequestUser(req);
    if (error) {
      return respondError(res, error.status, error.message, error.code);
    }

    if (user.deleted_at) {
      return respondError(
        res,
        403,
        "This account is no longer available.",
        "ACCOUNT_DELETED"
      );
    }

    if (!user.is_active) {
      return respondError(
        res,
        403,
        "Your account has been deactivated. Please contact support.",
        "ACCOUNT_DISABLED"
      );
    }

    if (!user.is_email_verified) {
      return respondError(
        res,
        403,
        "Please verify your email address before continuing.",
        "EMAIL_NOT_VERIFIED"
      );
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return respondError(res, 401, "Authentication required.", "UNAUTHENTICATED");
    }

    if (!roles.includes(req.user.role)) {
      return respondError(
        res,
        403,
        `Access denied. Required role: ${roles.join(" or ")}`,
        "FORBIDDEN"
      );
    }

    next();
  };
};

/**
 * AUTH-10: optionalAuth now re-checks the live user (existence + not deleted
 * + active) instead of trusting raw JWT claims. Failures are silent.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const { user, error } = await resolveRequestUser(req);
    if (!error && user && !user.deleted_at && user.is_active && user.is_email_verified) {
      req.user = user;
    }
  } catch {
    // Optional auth must never block public routes.
  }

  next();
};
