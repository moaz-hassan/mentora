import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function executeAction(reportId, actionType) {
  try {
    const res = await apiClient.post(`/api/reports/${reportId}/execute`, {
      actionType,
    });
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to execute action"));
  }
}
