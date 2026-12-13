import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function getExamples() {
  try {
    const res = await apiClient.get("/api/ai/examples");
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to load examples"));
  }
}
