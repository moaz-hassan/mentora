import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function getReportById(reportId) {
  try {
    const res = await apiClient.get(`/api/reports/${reportId}`);
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to fetch report"));
  }
}
