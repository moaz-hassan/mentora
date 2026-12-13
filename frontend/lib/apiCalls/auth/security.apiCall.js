import apiClient, { buildApiErrorResult } from "@/lib/apiClient";

export async function changePassword({ currentPassword, newPassword }) {
  try {
    const res = await apiClient.post("/api/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return res.data;
  } catch (error) {
    return buildApiErrorResult(error, "Failed to update password.");
  }
}

export async function logoutAllSessions() {
  try {
    const res = await apiClient.post("/api/auth/logout-all");
    return res.data;
  } catch (error) {
    return buildApiErrorResult(error, "Failed to log out all sessions.");
  }
}
