import apiClient from "@/lib/apiClient";
import { 
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export const getCourseForEdit = async (courseId) => {
  try {
    const response = await apiClient.get(`/api/courses/${courseId}`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};
