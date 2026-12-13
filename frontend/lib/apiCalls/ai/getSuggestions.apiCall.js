import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function getSuggestions(context) {
  try {
    const res = await apiClient.post("/api/ai/suggest", { context });
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to load suggestions"));
  }
}
