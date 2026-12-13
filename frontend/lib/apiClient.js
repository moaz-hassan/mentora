import axios from "axios";
import { getApiBaseUrl } from "@/lib/utils/apiHelpers";
import { getAuthToken, clearAuthSession } from "@/lib/utils/authSession";

export const apiClient = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token && !config.headers?.Authorization) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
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
      (code === "TOKEN_EXPIRED" ||
        code === "TOKEN_REVOKED" ||
        code === "INVALID_TOKEN")
    ) {
      clearAuthSession();
    }
    return Promise.reject(error);
  }
);

/**
 * Extracts a clean, user-friendly error message from an Axios or native Error.
 */
export function extractApiError(error, fallback = "Request failed") {
  if (!error) return fallback;
  const data = error.response?.data;
  if (data) {
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors
        .map((e) => e.msg || e.message || String(e))
        .join(", ");
    }
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
    if (typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  }
  return error.message || fallback;
}

/**
 * Builds a normalized error envelope compatible with legacy API callers.
 */
export function buildApiErrorResult(error, fallback = "Request failed") {
  const data = error?.response?.data;
  if (data && typeof data === "object") {
    return {
      success: false,
      message: extractApiError(error, fallback),
      error: extractApiError(error, fallback),
      code: data.code || null,
      status: error.response?.status || null,
      ...data,
      success: false,
    };
  }
  const msg = extractApiError(error, fallback);
  return {
    success: false,
    message: msg,
    error: msg,
    status: error?.response?.status || null,
  };
}

export default apiClient;
