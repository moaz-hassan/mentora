import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function getAISummary(reportId) {
  try {
    const res = await apiClient.get(`/api/reports/${reportId}/summary`);
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to fetch AI summary"));
  }
}
