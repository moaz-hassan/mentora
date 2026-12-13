import apiClient from "@/lib/apiClient";
import { 
  getApiBaseUrl 
} from "@/lib/utils/apiHelpers";

const API_URL = getApiBaseUrl();


const forgotPassword = async (email) => {
  if (!email) {
    return {
      success: false,
      error: "Email is required",
    };
  }
  
  try {
    const response = await apiClient.post(
      `/api/auth/forgot-password`,
      { email }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message };
  }
};

export default forgotPassword;
