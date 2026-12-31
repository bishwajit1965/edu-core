import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";

export const studentAxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1",
  withCredentials: true,
});

let studentAccessToken: string | null = null;

export const setStudentAccessToken = (token: string | null) => {
  studentAccessToken = token;
};

export const clearStudentAccessToken = () => {
  studentAccessToken = null;
};

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;

let failedQueue: {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}[] = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });

  failedQueue = [];
};

// Attach STUDENT access token only.
studentAxiosInstance.interceptors.request.use(
  (config) => {
    if (studentAccessToken) {
      config.headers.Authorization = `Bearer ${studentAccessToken}`;
    }

    if (!config.headers["Content-Type"]) {
      if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
      } else {
        config.headers["Content-Type"] = "application/json";
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Refresh using the STUDENT refresh endpoint only.
studentAxiosInstance.interceptors.response.use(
  (response) => response,

  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig;

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/refresh-token")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return studentAxiosInstance(originalRequest);
      });
    }

    isRefreshing = true;

    try {
      // Use the actual mounted StudentAuthRoutes path here.
      const response = await studentAxiosInstance.post(
        "/student-auth/refresh-token",
      );

      const newAccessToken = response.data.data;

      if (!newAccessToken) {
        throw new Error("Student access token missing from refresh response");
      }

      setStudentAccessToken(newAccessToken);

      processQueue(null, newAccessToken);

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

      return studentAxiosInstance(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError);
      clearStudentAccessToken();

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

export default studentAxiosInstance;
