import apiClient from "@/lib/apiClient";
import { 
  getAuthHeaders, 
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export const getUserProfile = async () => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.get(`/api/profile`, { headers });
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const updateUserProfile = async (profileData) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.put(
      `/api/profile`,
      profileData,
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const getNotificationPreferences = async () => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.get(`/api/users/notification-preferences`, { headers });
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const updateNotificationPreferences = async (preferences) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.put(
      `/api/users/notification-preferences`,
      preferences,
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const changePassword = async (currentPassword, newPassword, confirmPassword) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.post(
      `/api/auth/change-password`,
      { currentPassword, newPassword },
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};
