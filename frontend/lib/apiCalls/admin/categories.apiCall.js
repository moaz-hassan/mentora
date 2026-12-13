import apiClient from "@/lib/apiClient";
import { 
  getAuthHeaders, 
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();

export const categoriesAPI = {
  getAll: async () => {
    try {
      const response = await apiClient.get(`/api/categories`);
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  },
  create: async (data) => {
    try {
      const headers = getAuthHeaders();
      const response = await apiClient.post(`/api/categories`, data, { headers });
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  },
  update: async (id, data) => {
    try {
      const headers = getAuthHeaders();
      const response = await apiClient.put(`/api/categories/${id}`, data, { headers });
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  },
  delete: async (id) => {
    try {
      const headers = getAuthHeaders();
      const response = await apiClient.delete(`/api/categories/${id}`, { headers });
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  }
};

export const subcategoriesAPI = {
  getAll: async () => {
    try {
      const response = await apiClient.get(`/api/subcategories`);
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  },
  create: async (data) => {
    try {
      const headers = getAuthHeaders();
      const response = await apiClient.post(`/api/subcategories`, data, { headers });
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  },
  update: async (id, data) => {
    try {
      const headers = getAuthHeaders();
      const response = await apiClient.put(`/api/subcategories/${id}`, data, { headers });
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  },
  delete: async (id) => {
    try {
      const headers = getAuthHeaders();
      const response = await apiClient.delete(`/api/subcategories/${id}`, { headers });
      return response.data;
    } catch (error) {
      return error.response?.data || { success: false, message: error.message };
    }
  }
};
