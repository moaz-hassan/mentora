import apiClient, { extractApiError } from "@/lib/apiClient";

export const getCategories = async () => {
  try {
    const res = await apiClient.get("/api/categories");
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to fetch categories"));
  }
};
