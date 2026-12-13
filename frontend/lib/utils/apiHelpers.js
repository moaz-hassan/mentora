import {
  getAuthToken,
  getAuthHeaders,
  clearAuthSession,
  setAuthToken,
  hasAuthToken,
} from "./authSession";

export { getAuthToken, getAuthHeaders, setAuthToken, hasAuthToken };

export const clearAuthTokens = clearAuthSession;

export const getApiBaseUrl = () => {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000").replace(
    /\/+$/,
    ""
  );
};
