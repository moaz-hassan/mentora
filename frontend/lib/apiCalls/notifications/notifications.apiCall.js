import apiClient from "@/lib/apiClient";
import { 
  getAuthHeaders, 
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export const getUnreadNotificationCount = async () => {
  try {
    const response = await apiClient.get("/api/notifications/unread-count");
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};

export const getNotifications = async (page = 1, limit = 10) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.get(
      `/api/notifications?page=${page}&limit=${limit}`,
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.patch(
      `/api/notifications/${notificationId}`,
      {},
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const markAllNotificationsAsRead = async () => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.post(
      `/api/notifications/mark-all-read`,
      {},
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const deleteNotification = async (notificationId) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.delete(
      `/api/notifications/${notificationId}`,
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};
