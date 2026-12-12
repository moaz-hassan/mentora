import instructorApplicationRepository from "../../repositories/users/instructorApplication.repository.js";
import userRepository from "../../repositories/auth/user.repository.js";
import { createNotification } from "../communication/notification.service.js";
import { recordSecurityEvent } from "../security/securityAudit.service.js";
import { createError } from "../../utils/appError.js";
import { runInTransaction } from "../../utils/transaction.util.js";

/**
 * DP-12: instructor upgrade = application form → admin approve/reject.
 * The old instant `become-instructor` conversion is removed.
 */

export const submitApplication = async (userId, data, ctx = {}) => {
  const user = await userRepository.findById(userId);
  if (!user || user.deleted_at) {
    throw createError("User not found", 404, "USER_NOT_FOUND");
  }

  if (user.role !== "student") {
    throw createError(
      "Only students can apply to become instructors",
      400,
      "ROLE_NOT_ELIGIBLE"
    );
  }

  const pending = await instructorApplicationRepository.findPendingByUser(userId);
  if (pending) {
    throw createError(
      "You already have a pending instructor application",
      409,
      "APPLICATION_PENDING"
    );
  }

  const application = await instructorApplicationRepository.create({
    user_id: userId,
    motivation: data.motivation,
    experience: data.experience,
    links: data.links || [],
    status: "pending",
  });

  await recordSecurityEvent({
    action: "instructor_application_submitted",
    userId,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
    metadata: { application_id: application.id },
  });

  return application.toJSON();
};

export const listApplications = async ({ status, page = 1, limit = 20 } = {}) => {
  const filter = {};
  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [applications, total] = await Promise.all([
    instructorApplicationRepository.find(filter, { skip, limit }),
    instructorApplicationRepository.count(filter),
  ]);

  return {
    applications: applications.map((application) => application.toJSON()),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
};

export const approveApplication = async (applicationId, actor = null, ctx = {}) => {
  const application = await instructorApplicationRepository.findById(applicationId);
  if (!application) {
    throw createError("Application not found", 404, "APPLICATION_NOT_FOUND");
  }
  if (application.status !== "pending") {
    throw createError("Application is not pending", 409, "APPLICATION_NOT_PENDING");
  }

  const applicant = await userRepository.findById(application.user_id);
  if (!applicant || applicant.deleted_at) {
    throw createError("Applicant no longer exists", 409, "APPLICANT_UNAVAILABLE");
  }

  const { updated, roleChanged } = await runInTransaction(async (session) => {
    const nextApp = await instructorApplicationRepository.findOneAndUpdatePending(
      applicationId,
      {
        status: "approved",
        reviewed_by: actor,
        reviewed_at: new Date(),
      },
      { session }
    );
    if (!nextApp) {
      throw createError("Application is not pending", 409, "APPLICATION_NOT_PENDING");
    }

    let didChangeRole = false;
    if (applicant.role !== "instructor") {
      const changed = await userRepository.updateRoleIfCurrentAndRevoke(
        application.user_id,
        "student",
        "instructor",
        { session }
      );
      if (changed) {
        didChangeRole = true;
      }
    }

    return { updated: nextApp, roleChanged: didChangeRole };
  });

  await recordSecurityEvent({
    action: "instructor_application_approved",
    userId: actor,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
    metadata: {
      application_id: updated.id,
      applicant_id: application.user_id,
      role_changed: roleChanged,
    },
  });

  try {
    await createNotification({
      user_id: application.user_id,
      type: "success",
      title: "Instructor application approved",
      message:
        "Congratulations! Your instructor application has been approved. You can now start creating courses.",
      related_id: updated.id,
      related_type: "instructor_application",
    });
  } catch (error) {
    console.error("Failed to notify applicant:", error.message);
  }

  return { application: updated.toJSON(), role_changed: roleChanged };
};

export const rejectApplication = async (applicationId, reason, actor = null, ctx = {}) => {
  const application = await instructorApplicationRepository.findById(applicationId);
  if (!application) {
    throw createError("Application not found", 404, "APPLICATION_NOT_FOUND");
  }
  if (application.status !== "pending") {
    throw createError("Application is not pending", 409, "APPLICATION_NOT_PENDING");
  }

  const updated = await instructorApplicationRepository.findOneAndUpdatePending(
    applicationId,
    {
      status: "rejected",
      rejection_reason: reason,
      reviewed_by: actor,
      reviewed_at: new Date(),
    }
  );
  if (!updated) {
    throw createError("Application is not pending", 409, "APPLICATION_NOT_PENDING");
  }

  await recordSecurityEvent({
    action: "instructor_application_rejected",
    userId: actor,
    ip: ctx.ip,
    userAgent: ctx.userAgent,
    metadata: { application_id: updated.id, applicant_id: application.user_id },
  });

  try {
    await createNotification({
      user_id: application.user_id,
      type: "warning",
      title: "Instructor application update",
      message: `Your instructor application was not approved at this time. Reason: ${reason}`,
      related_id: updated.id,
      related_type: "instructor_application",
    });
  } catch (error) {
    console.error("Failed to notify applicant:", error.message);
  }

  return updated.toJSON();
};

export default {
  submitApplication,
  listApplications,
  approveApplication,
  rejectApplication,
};
