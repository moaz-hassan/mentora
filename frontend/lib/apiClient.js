import axios from "axios";
import Cookies from "js-cookie";
import { getApiBaseUrl } from "@/lib/utils/apiHelpers";

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token =
    Cookies.get("authToken") ||
    (typeof window !== "undefined" ? localStorage.getItem("authToken") || localStorage.getItem("token") : null);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const code = error.response?.data?.code;
    if (
      status === 401 &&
      (code === "TOKEN_EXPIRED" || code === "TOKEN_REVOKED" || code === "INVALID_TOKEN")
    ) {
      Cookies.remove("authToken");
      if (typeof window !== "undefined") {
        localStorage.removeItem("authToken");
        localStorage.removeItem("token");
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
