import apiClient from "@/lib/apiClient";
import { getApiBaseUrl } from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();

export default async function resendVerificationApiCall(email) {
  const cleanEmail = String(email || "").trim();
  if (!cleanEmail) {
    return { success: false, message: "Please enter your email address first." };
  }

  try {
    const response = await apiClient.post(`/api/auth/resend-verification`, {
      email: cleanEmail,
    });
    return response.data;
  } catch (error) {
    return (
      error.response?.data || {
        success: false,
        message: error.message || "Failed to resend verification email.",
      }
    );
  }
}
