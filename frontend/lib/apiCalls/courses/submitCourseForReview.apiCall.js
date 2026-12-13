import apiClient from "@/lib/apiClient";
import { 
  getAuthHeaders,
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export const submitForReview = async (courseId) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.post(
      `/api/courses/${courseId}/submit-review`,
      {},
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};
