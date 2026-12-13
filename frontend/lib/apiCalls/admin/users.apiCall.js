import apiClient from "@/lib/apiClient";
import { 
  getAuthHeaders, 
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


export const getAllUsers = async () => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.get(`/api/users`, { headers });
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const updateUserRole = async (userId, newRole) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.put(
      `/api/users/${userId}`,
      { role: newRole },
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};


export const toggleUserStatus = async (userId) => {
  try {
    const headers = getAuthHeaders();
    const response = await apiClient.patch(
      `/api/admin/users/${userId}/status`,
      {},
      { headers }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};
