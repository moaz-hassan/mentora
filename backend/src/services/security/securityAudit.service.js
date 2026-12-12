import auditLogRepository from "../../repositories/admin/auditLog.repository.js";

/**
 * DP-14: security events are recorded in `audit_logs` with `category:"security"`.
 * Audit failures must never break the auth/account flow — they are logged only.
 */
export const recordSecurityEvent = async ({
  action,
  userId = null,
  status = "success",
  ip = "",
  userAgent = "",
  metadata = {},
}) => {
  try {
    await auditLogRepository.create({
      category: "security",
      action,
      user_id: userId,
      status,
      ip_address: ip || "",
      user_agent: userAgent || "",
      details: metadata,
    });
  } catch (error) {
    console.error("Failed to record security event:", error.message);
  }
};

export default { recordSecurityEvent };
