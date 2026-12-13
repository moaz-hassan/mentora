import apiClient from "@/lib/apiClient";
import { 
  getAuthHeaders, 
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export const getInstructorAnalytics = async (courseId = null, days = 30) => {
  try {
    const headers = getAuthHeaders();
    
    
    const params = {};
    if (courseId) {
      params.courseId = courseId;
    }
    params.days = days;

    
    const response = await apiClient.get(`/api/instructor/analytics`, {
      headers,
      params,
    });

    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};

export const exportInstructorAnalytics = async (courseId = null, days = 30) => {
  try {
    const headers = getAuthHeaders();
    
    
    const params = {};
    if (courseId) {
      params.courseId = courseId;
    }
    params.days = days;

    
    const response = await apiClient.get(`/api/instructor/analytics/export`, {
      headers,
      params,
    });

    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }

}