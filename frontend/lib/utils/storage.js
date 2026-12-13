/**
 * SSR-safe browser storage wrapper.
 * UI components must never access window.localStorage or sessionStorage directly.
 */

export function getStorageItem(key, fallback = null) {
  if (typeof window === "undefined") return fallback;
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

export function setStorageItem(key, value) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorageItem(key) {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function getJsonStorage(key, fallback = null) {
  const raw = getStorageItem(key, null);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function setJsonStorage(key, value) {
  try {
    return setStorageItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

export function getSessionItem(key, fallback = null) {
  if (typeof window === "undefined") return fallback;
  try {
    const val = window.sessionStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

export function setSessionItem(key, value) {
  if (typeof window === "undefined") return false;
  try {
    window.sessionStorage.setItem(key, String(value));
    return true;
  } catch {
    return false;
  }
}

export function removeSessionItem(key) {
  if (typeof window === "undefined") return false;
  try {
    window.sessionStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
