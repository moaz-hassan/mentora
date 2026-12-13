import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function getActionRecommendations(reportId) {
  try {
    const res = await apiClient.get(`/api/reports/${reportId}/recommendations`);
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to load recommendations"));
  }
}
