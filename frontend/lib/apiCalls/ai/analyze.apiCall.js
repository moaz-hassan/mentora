import apiClient, { extractApiError } from "@/lib/apiClient";

export default async function analyze(content, analysisType) {
  try {
    const res = await apiClient.post("/api/ai/analyze", {
      content,
      analysisType,
    });
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Analysis failed"));
  }
}
