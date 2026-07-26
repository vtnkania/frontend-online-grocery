import axios from "axios";
import { getStoredToken, clearStoredToken } from "./auth-token";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api/v1",
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const authAttemptPaths = ["/auth/login", "/auth/google", "/auth/github/callback"];
    const isAuthAttempt = authAttemptPaths.includes(error.config?.url || "");
    if (typeof window !== "undefined" && error.response?.status === 401 && !isAuthAttempt) {
      clearStoredToken();
      const path = `${window.location.pathname}${window.location.search}`;
      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = `/login?redirect=${encodeURIComponent(path)}`;
      }
    }
    return Promise.reject(error);
  },
);
