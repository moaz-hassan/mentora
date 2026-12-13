import Cookies from "js-cookie";
import { getStorageItem, removeStorageItem } from "./storage";

const AUTH_COOKIE_KEY = "authToken";

/**
 * Central client auth-token session manager.
 * All hooks, stores, and apiClient read/write auth cookies exclusively through here.
 */
export function getAuthToken() {
  const cookieToken = Cookies.get(AUTH_COOKIE_KEY);
  if (cookieToken) return cookieToken;
  return getStorageItem("authToken") || getStorageItem("token") || null;
}

export function setAuthToken(token, options = {}) {
  if (!token) return;
  const isHttps =
    typeof window !== "undefined" && window.location.protocol === "https:";
  Cookies.set(AUTH_COOKIE_KEY, token, {
    sameSite: "lax",
    secure: isHttps,
    ...options,
  });
}

export function clearAuthSession() {
  Cookies.remove(AUTH_COOKIE_KEY);
  removeStorageItem("authToken");
  removeStorageItem("token");
}

export function hasAuthToken() {
  return Boolean(getAuthToken());
}

export function getAuthHeaders(token = null) {
  const resolved = token || getAuthToken();
  return resolved ? { Authorization: `Bearer ${resolved}` } : {};
}
