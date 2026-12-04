import axios from "axios";

const defaultBaseUrl = import.meta.env.PROD
  ? "/api"
  : "http://localhost:8000/api";

const baseURL = import.meta.env.VITE_API_URL || defaultBaseUrl;

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = String(error?.config?.url || "");
    const isAuthProbe =
      url.includes("/auth/me") ||
      url.includes("/auth/login") ||
      url.includes("/auth/logout");

    if (status === 401 && !isAuthProbe && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("flowcrm:unauthorized"));
    }

    return Promise.reject(error);
  },
);

export const getApiErrorMessage = (error, fallback = "Something went wrong.") => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message === "Network Error") {
    return "Unable to connect to the server. Please check your network or API configuration.";
  }
  return fallback;
};

export const buildApiUrl = (path) => {
  const cleanBase = baseURL.replace(/\/+$/, "");
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${cleanBase}${cleanPath}`;
};
