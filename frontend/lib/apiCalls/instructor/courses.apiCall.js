import apiClient from "@/lib/apiClient";
import { 
  getAuthHeaders, 
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export const submitCourseForReview = async (courseId) => {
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

export const getInstructorCourse = async (courseId) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.get(`/api/instructor/courses/${courseId}`, { headers });
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const updateCourse = async (courseId, courseData) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.put(
      `/api/courses/${courseId}`,
      courseData,
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const deleteInstructorCourse = async (courseId) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.delete(`/api/courses/${courseId}`, { headers });
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};
