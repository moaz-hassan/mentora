import apiClient from "@/lib/apiClient";
import { getApiBaseUrl } from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export default async function getRelatedCourses(courseId, category = null, limit = 4) {
  try {
    const response = await apiClient.get(`/api/courses/${courseId}/related`, {
      params: { limit }
    });
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
}
