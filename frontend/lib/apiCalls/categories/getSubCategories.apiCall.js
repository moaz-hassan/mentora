import apiClient, { extractApiError } from "@/lib/apiClient";

export const getSubCategories = async (categoryId = null) => {
  try {
    const url = categoryId
      ? `/api/categories/${categoryId}/subcategories`
      : "/api/subcategories";
    const res = await apiClient.get(url);
    return res.data;
  } catch (error) {
    throw new Error(extractApiError(error, "Failed to fetch subcategories"));
  }
};
