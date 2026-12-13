import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function getReports(filters = {}) {
  try {
    const params = {};
    if (filters.status) params.status = filters.status;
    if (filters.type) params.type = filters.type;
    if (filters.dateRange) params.dateRange = filters.dateRange;
    if (filters.search) params.search = filters.search;

    const res = await apiClient.get("/api/reports", { params });
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to fetch reports"));
  }
}
