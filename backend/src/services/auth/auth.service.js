import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userRepository from "../../repositories/auth/user.repository.js";
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
} from "./email.service.js";
import {
  issueToken,
  consumeToken,
  getActiveToken,
} from "./token.service.js";
import { recordSecurityEvent } from "../security/securityAudit.service.js";
import { getJwtSecret, jwtExpiresIn } from "../../config/env.js";
import { createError } from "../../utils/appError.js";

// ─── Constants ────────────────────────────────────────────────────────────────

const BCRYPT_ROUNDS = 10;
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const RESET_COOLDOWN_MS = 60 * 1000;
// Pre-computed bcrypt hash (cost 10) for constant-time failure on unknown/deleted emails.
const DUMMY_BCRYPT_HASH = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8S9q3b6B9G3uS9X9z8p0u1e2r3t4y5";

const GENERIC_FORGOT_MESSAGE =
  "If an account with this email exists, a password reset email has been sent.";
const GENERIC_RESEND_MESSAGE =
  "If an account with this email exists and is not verified, a verification email has been sent.";

const defaultProfile = () => ({
  bio: "",
  avatar_url: "",
  headline: "",
  social_links: {},
});

// ─── Registration (DP-01: public registration = student only) ────────────────

export const registerUser = async (userData, ctx = {}) => {
  const { first_name, last_name, password } = userData;
  const email = String(userData.email || "").toLowerCase().trim();

  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    throw createError("email already exists", 409, "DUPLICATE_ENTRY", { field: "email" });
  }

  const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

  // Order per AUTH-17: create the user BEFORE issuing/sending anything,
  // so a failed email can never leave an orphan token.
  const user = await userRepository.create({
    first_name,
    last_name,
    email,
    password: hashedPassword,
    role: "student", // forced — the request body can never influence the role
    profile: defaultProfile(),
  });

  const verificationToken = await issueToken(email, "verify-email");
  await sendVerificationEmail(email, verificationToken);

  await recordSecurityEvent({
    action: "user_registered",
    userId: user.id,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
    metadata: { email },
  });

  return user.toJSON();
};

// ─── Login ────────────────────────────────────────────────────────────────────

export const loginUser = async (email, password, ctx = {}) => {
  const normalizedEmail = String(email || "").toLowerCase().trim();
  const user = await userRepository.findByEmail(normalizedEmail, true);

  if (!user) {
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    await recordSecurityEvent({
      action: "login_failed",
      status: "failed",
      ip: ctx.ip,
      userAgent: ctx.userAgent,
      metadata: { email: normalizedEmail, reason: "unknown_email" },
    });
    throw createError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  if (user.deleted_at) {
    await bcrypt.compare(password, DUMMY_BCRYPT_HASH);
    await recordSecurityEvent({
      action: "login_failed",
      userId: user.id,
      status: "failed",
      ip: ctx.ip,
      userAgent: ctx.userAgent,
      metadata: { reason: "account_deleted" },
    });
    throw createError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  const lockedUntil = user.security?.locked_until;
  const lockActive = Boolean(lockedUntil && new Date(lockedUntil) > new Date());

  if (lockActive) {
    await recordSecurityEvent({
      action: "login_blocked_locked",
      userId: user.id,
      status: "failed",
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });
    throw createError(
      "Too many failed login attempts. Please try again later.",
      429,
      "ACCOUNT_LOCKED"
    );
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    const { failedLogins, locked: lockdownReached } =
      await userRepository.recordFailedLogin(
        user.id,
        MAX_LOGIN_ATTEMPTS,
        LOGIN_LOCK_MS
      );

    await recordSecurityEvent({
      action: "login_failed",
      userId: user.id,
      status: "failed",
      ip: ctx.ip,
      userAgent: ctx.userAgent,
      metadata: { failed_logins: failedLogins, locked: lockdownReached },
    });

    throw createError("Invalid credentials", 401, "INVALID_CREDENTIALS");
  }

  // Password is correct — gate on account state (DP-03 / DP-10).
  if (!user.is_active) {
    await recordSecurityEvent({
      action: "login_blocked_disabled",
      userId: user.id,
      status: "failed",
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });
    throw createError(
      "Your account has been deactivated. Please contact support.",
      403,
      "ACCOUNT_DISABLED"
    );
  }

  if (!user.is_email_verified) {
    await recordSecurityEvent({
      action: "login_blocked_unverified",
      userId: user.id,
      status: "failed",
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });
    throw createError(
      "Please verify your email address before signing in.",
      403,
      "EMAIL_NOT_VERIFIED"
    );
  }

  await userRepository.updateSecurity(user.id, {
    failed_logins: 0,
    locked_until: null,
  });

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      tv: user.token_version || 0,
    },
    getJwtSecret(),
    { expiresIn: jwtExpiresIn() }
  );

  await recordSecurityEvent({
    action: "login_success",
    userId: user.id,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
  });

  return { user: user.toJSON(), token };
};

// ─── Email verification ───────────────────────────────────────────────────────

export const verifyEmail = async (email, token, ctx = {}) => {
  const normalizedEmail = String(email || "").toLowerCase().trim();

  await consumeToken(normalizedEmail, "verify-email", token);

  const user = await userRepository.findByEmail(normalizedEmail);
  if (!user || user.deleted_at) {
    throw createError("Invalid or expired token", 400, "INVALID_TOKEN");
  }

  await userRepository.markEmailVerified(user.id);

  await recordSecurityEvent({
    action: "email_verified",
    userId: user.id,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
  });

  return { message: "Email verified successfully" };
};

/**
 * DP-16: public resend — enumeration-safe (generic response), cooldown-limited.
 */
export const resendVerificationEmail = async (email, ctx = {}) => {
  const normalizedEmail = String(email || "").toLowerCase().trim();
  const user = await userRepository.findByEmail(normalizedEmail);

  if (user && !user.is_email_verified && !user.deleted_at) {
    const activeToken = await getActiveToken(normalizedEmail, "verify-email");
    const withinCooldown =
      activeToken &&
      Date.now() - new Date(activeToken.createdAt).getTime() < RESEND_COOLDOWN_MS;

    if (!withinCooldown) {
      const verificationToken = await issueToken(normalizedEmail, "verify-email");
      await sendVerificationEmail(normalizedEmail, verificationToken);

      await recordSecurityEvent({
        action: "verification_resent",
        userId: user.id,
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });
    }
  }

  return { message: GENERIC_RESEND_MESSAGE };
};

// ─── Password reset ───────────────────────────────────────────────────────────

/** DP-03 family: generic 200 for unknown emails (no account enumeration). */
export const forgotPassword = async (email, ctx = {}) => {
  const normalizedEmail = String(email || "").toLowerCase().trim();
  const user = await userRepository.findByEmail(normalizedEmail);

  if (user && !user.deleted_at) {
    const activeToken = await getActiveToken(normalizedEmail, "reset-password");
    const withinCooldown =
      activeToken &&
      Date.now() - new Date(activeToken.createdAt).getTime() < RESET_COOLDOWN_MS;

    if (!withinCooldown) {
      const resetToken = await issueToken(normalizedEmail, "reset-password");
      await sendPasswordResetEmail(normalizedEmail, resetToken);

      await recordSecurityEvent({
        action: "password_reset_requested",
        userId: user.id,
        ip: ctx.ip,
        userAgent: ctx.userAgent,
      });
    }
  }

  return { message: GENERIC_FORGOT_MESSAGE };
};

export const resetPassword = async (email, token, newPassword, ctx = {}) => {
  const normalizedEmail = String(email || "").toLowerCase().trim();

  await consumeToken(normalizedEmail, "reset-password", token);

  const user = await userRepository.findByEmail(normalizedEmail);
  if (!user || user.deleted_at) {
    throw createError("Invalid or expired token", 400, "INVALID_TOKEN");
  }

  const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await userRepository.updatePasswordAndRevokeSessions(user.id, hashedPassword); // DP-04: atomic update + kill all sessions

  await recordSecurityEvent({
    action: "password_reset_completed",
    userId: user.id,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
  });

  return { message: "Password has been reset successfully, you can now login" };
};

// ─── Change password (authenticated) ─────────────────────────────────────────

export const changePassword = async (userId, currentPassword, newPassword, ctx = {}) => {
  const user = await userRepository.findById(userId, true);
  if (!user || user.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
  if (!isPasswordValid) {
    throw createError("Invalid current password", 401, "INVALID_CREDENTIALS");
  }

  if (currentPassword === newPassword) {
    throw createError(
      "New password must be different from your current password",
      400,
      "SAME_PASSWORD"
    );
  }

  const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  await userRepository.updatePasswordAndRevokeSessions(user.id, hashedPassword); // DP-04: atomic update + revoke all sessions

  await recordSecurityEvent({
    action: "password_changed",
    userId: user.id,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
  });

  return { message: "Password changed successfully. Please sign in again." };
};

/** DP-04: log-out-all — bump token_version, every issued JWT dies. */
export const logoutAll = async (userId, ctx = {}) => {
  const user = await userRepository.findById(userId);
  if (!user || user.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  await userRepository.incrementTokenVersion(user.id);

  await recordSecurityEvent({
    action: "logout_all",
    userId: user.id,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
  });

  return { message: "All sessions have been signed out." };
};

// ─── Current user (DP-09: embedded profile only, no shim) ────────────────────

export const getCurrentUser = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user || user.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  return user.toJSON();
};

export default {
  registerUser,
  loginUser,
  verifyEmail,
  resendVerificationEmail,
  forgotPassword,
  resetPassword,
  changePassword,
  logoutAll,
  getCurrentUser,
};
