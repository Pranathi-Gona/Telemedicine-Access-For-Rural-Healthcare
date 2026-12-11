import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15000,
});

// Attach JWT token (once auth exists in Phase 6) to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("tn_auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize errors so components can rely on a consistent shape
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      "Something went wrong. Please try again.";
    return Promise.reject({ message, status: error.response?.status });
  },
);

export default api;
