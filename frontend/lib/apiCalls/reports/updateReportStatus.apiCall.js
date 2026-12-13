import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function updateReportStatus(reportId, status) {
  try {
    const res = await apiClient.patch(`/api/reports/${reportId}`, { status });
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to update report status"));
  }
}
