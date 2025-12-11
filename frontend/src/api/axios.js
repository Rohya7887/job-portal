// src/api/axios.js
import axios from "axios";
import { toast } from "react-toastify";

// Base URL (Vite env or fallback)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // if backend uses cookies for refresh token
});

// Helper to get tokens
const getAccessToken = () => localStorage.getItem("accessToken");
const getRefreshToken = () => localStorage.getItem("refreshToken");
const setTokens = ({ accessToken, refreshToken }) => {
  if (accessToken) localStorage.setItem("accessToken", accessToken);
  if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
};
const clearTokens = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("user");
};

// Attach access token
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// Refresh flow state
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalRequest = err.config;

    // Network error
    if (!err.response) {
      toast.error("Network error — check your connection");
      return Promise.reject(err);
    }

    // If 401 and not retrying already
    if (err.response.status === 401 && !originalRequest._retry) {
      // avoid infinite loops
      originalRequest._retry = true;

      if (isRefreshing) {
        // queue requests until refresh completes
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = "Bearer " + token;
            return api(originalRequest);
          })
          .catch((e) => Promise.reject(e));
      }

      isRefreshing = true;

      // Call refresh endpoint
      try {
        const refreshToken = getRefreshToken();

        // If no refresh token -> logout
        if (!refreshToken) {
          clearTokens();
          toast.error("Session expired. Please login again.");
          isRefreshing = false;
          return Promise.reject(err);
        }

        const response = await axios.post(
          `${BASE_URL}/api/auth/refresh`,
          { refreshToken },
          { headers: { "Content-Type": "application/json" }, withCredentials: true }
        );

        // Expect { accessToken, refreshToken (maybe) }
        const { accessToken, refreshToken: newRefresh } = response.data;
        setTokens({ accessToken, refreshToken: newRefresh || refreshToken });

        api.defaults.headers.common["Authorization"] = "Bearer " + accessToken;
        originalRequest.headers["Authorization"] = "Bearer " + accessToken;
        processQueue(null, accessToken);

        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        clearTokens();
        toast.error(
          (refreshError?.response?.data?.message) ||
            "Session expired. Please login again."
        );
        return Promise.reject(refreshError);
      }
    }

    // Handle other status codes with friendly toasts
    const status = err.response.status;
    const data = err.response.data || {};
    const message =
      data.message || data.msg || data.error || "Something went wrong";

    if (status >= 500) {
      toast.error("Server error — please try again later.");
    } else if (status >= 400) {
      // show specific friendly messages for common client errors
      if (status === 404) toast.info("Resource not found.");
      else if (status === 403) toast.warn("You don't have permission for this.");
      else if (status === 400) toast.error(message);
      else toast.error(message);
    }

    return Promise.reject(err);
  }
);

export { getAccessToken, getRefreshToken, setTokens, clearTokens };
export default api;
