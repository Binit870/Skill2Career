import axios from "axios";

export const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const TOKEN_KEY = "token";
const USER_KEY = "user";

export const getStoredToken = () =>
  localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);

export const setStoredAuth = (token, user) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  // Keep sessionStorage in sync so any legacy reads remain consistent
  if (token) sessionStorage.setItem(TOKEN_KEY, token);
  if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearStoredAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
};

const api = axios.create({
  baseURL: API,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token automatically
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired/invalid sessions cleanly without breaking wrong-password login errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const reqUrl = error.config?.url || "";
    const isAuthAttempt =
      reqUrl.includes("/api/auth/login") ||
      reqUrl.includes("/api/auth/signup") ||
      reqUrl.includes("/api/auth/forgot-password") ||
      reqUrl.includes("/api/auth/reset-password") ||
      reqUrl.includes("/api/auth/change-password") ||
      reqUrl.includes("/api/auth/account");

    const onAuthPage =
      typeof window !== "undefined" &&
      ["/login", "/signup", "/forgot-password"].some((p) =>
        window.location.pathname.startsWith(p)
      );

    if (status === 401 && !isAuthAttempt && getStoredToken()) {
      clearStoredAuth();
      if (!onAuthPage) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
