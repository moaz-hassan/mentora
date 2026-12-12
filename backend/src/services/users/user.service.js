import userRepository from "../../repositories/auth/user.repository.js";
import { recordSecurityEvent } from "../security/securityAudit.service.js";
import { createError } from "../../utils/appError.js";
import escapeRegex from "../../utils/escapeRegex.js";

/**
 * Admin user-management surface (DP-11):
 * - canonical fields only, explicit whitelist (no mass assignment — AUTH-26)
 * - real pagination + total (no silent 20-row cap — AUTH-14)
 * - self / last-admin guards (AUTH-13)
 * - soft delete only; financial rows are never touched (DP-08)
 * - role/status changes are audited (DP-14)
 */

const countActiveAdmins = () =>
  userRepository.count({ role: "admin", is_active: true, deleted_at: null });

export const getAllUsers = async ({ page = 1, limit = 20, search = "" } = {}) => {
  const safePage = Math.max(Number(page) || 1, 1);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const filter = { deleted_at: null };

  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { first_name: regex },
      { last_name: regex },
      { email: regex },
    ];
  }

  const skip = (safePage - 1) * safeLimit;
  const [users, total] = await Promise.all([
    userRepository.find(filter, { skip, limit: safeLimit }),
    userRepository.count(filter),
  ]);

  return {
    users: users.map((user) => user.toJSON()),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit) || 1,
  };
};

export const getUserById = async (userId) => {
  const user = await userRepository.findById(userId);
  if (!user || user.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  return user.toJSON();
};

export const updateUser = async (userId, updateData, actor = null, ctx = {}) => {
  const target = await userRepository.findById(userId);
  if (!target || target.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  // Whitelist only (AUTH-26): privileged fields have dedicated flows.
  const allowedUpdates = {};
  if (updateData.first_name !== undefined) {
    allowedUpdates.first_name = updateData.first_name;
  }
  if (updateData.last_name !== undefined) {
    allowedUpdates.last_name = updateData.last_name;
  }

  const roleChangeRequested =
    updateData.role !== undefined && updateData.role !== target.role;

  if (roleChangeRequested) {
    if (target.is_active && target.role === "admin" && updateData.role !== "admin") {
      const admins = await countActiveAdmins();
      if (admins <= 1) {
        throw createError(
          "Cannot change the role of the last remaining admin",
          400,
          "LAST_ADMIN"
        );
      }
    }

    if (actor && userId === actor && updateData.role !== "admin") {
      throw createError(
        "You cannot demote your own admin account",
        400,
        "CANNOT_DEMOTE_SELF"
      );
    }

    allowedUpdates.role = updateData.role;
  }

  const updated = await userRepository.updateByIdWithRevoke(
    userId,
    allowedUpdates,
    roleChangeRequested
  );

  if (roleChangeRequested) {
    await recordSecurityEvent({
      action: "role_changed",
      userId: actor,
      ip: ctx.ip,
      userAgent: ctx.userAgent,
      metadata: {
        target_user_id: target.id,
        from: target.role,
        to: updateData.role,
      },
    });
  }

  return updated.toJSON();
};

export const deleteUser = async (userId, actor = null, ctx = {}) => {
  if (actor && userId === actor) {
    throw createError("You cannot delete your own account", 400, "CANNOT_DELETE_SELF");
  }

  const target = await userRepository.findById(userId);
  if (!target || target.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  if (target.is_active && target.role === "admin") {
    const admins = await countActiveAdmins();
    if (admins <= 1) {
      throw createError(
        "Cannot delete the last remaining admin",
        400,
        "LAST_ADMIN"
      );
    }
  }

  await userRepository.softDeleteById(userId);

  await recordSecurityEvent({
    action: "user_soft_deleted",
    userId: actor,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
    metadata: { target_user_id: target.id, email: target.email },
  });

  return { message: "User deleted successfully" };
};

export const toggleUserStatus = async (userId, actor = null, ctx = {}) => {
  if (actor && userId === actor) {
    throw createError(
      "You cannot change your own account status",
      400,
      "CANNOT_TOGGLE_SELF"
    );
  }

  const target = await userRepository.findById(userId);
  if (!target || target.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  if (target.is_active && target.role === "admin") {
    const admins = await countActiveAdmins();
    if (admins <= 1) {
      throw createError(
        "Cannot deactivate the last remaining admin",
        400,
        "LAST_ADMIN"
      );
    }
  }

  const updated = await userRepository.updateByIdWithRevoke(
    userId,
    { is_active: !target.is_active },
    true // DP-04: status change revokes sessions atomically
  );

  await recordSecurityEvent({
    action: "status_changed",
    userId: actor,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
    metadata: {
      target_user_id: target.id,
      is_active: !target.is_active,
    },
  });

  return updated.toJSON();
};

export default {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus,
};
