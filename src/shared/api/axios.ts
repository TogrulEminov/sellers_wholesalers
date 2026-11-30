import axios, {
  type AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { antdMessage as message } from "@/utils/antdFeedback";
import { ENV } from "@/utils/env";
import { API_ROUTES } from "./apiRoutes";
import { StorageKey } from "./enums";
import { errorParser } from "./errorParser";
import type { ApiResponse } from "./types";

export interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  skipGlobalError?: boolean;
  skipSuccessToast?: boolean;
}

const isBrowser = typeof window !== "undefined";

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });
  failedQueue = [];
};

let onUnauthorizedCallback: (() => void) | null = null;
export function registerUnauthorizedHandler(handler: () => void) {
  onUnauthorizedCallback = handler;
}


export const apiClient: AxiosInstance = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const currentLang = isBrowser
      ? localStorage.getItem(StorageKey.LANGUAGE) || ENV.DEFAULT_LANG
      : ENV.DEFAULT_LANG;

    if (config.headers) {
      config.headers["Accept-Language"] = currentLang;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => {
    const config = response.config as CustomAxiosRequestConfig;
    const responseData = response.data as ApiResponse | undefined;

    if (isBrowser && responseData && typeof responseData === "object" && responseData.message) {
      const isMutation = ["post", "put", "patch", "delete"].includes(
        config.method?.toLowerCase() || "",
      );
      if (isMutation && !config.skipSuccessToast) {
        message.success(responseData.message);
      }
    }

    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomAxiosRequestConfig | undefined;

    if (!originalRequest) {
      return Promise.reject(errorParser(error));
    }

    const status = error.response?.status;
    const isRefreshCall = originalRequest.url?.includes(API_ROUTES.auth.refresh);
    const isMeCall = originalRequest.url?.includes(API_ROUTES.users.me);

    if (status === 401 && !originalRequest._retry && !isRefreshCall) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => apiClient(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await axios.post(
          `${ENV.API_BASE_URL}${API_ROUTES.auth.refresh}`,
          {},
          {
            withCredentials: true,
            headers: { "Content-Type": "application/json" },
          },
        );

        processQueue(null);
        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr);
        onUnauthorizedCallback?.();

        // `users/me` yoxlaması deyilsə və login səhifəsində deyiliksə login-ə yönləndir
        if (isBrowser && !isMeCall && !window.location.pathname.startsWith("/login")) {
          window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
        }

        return Promise.reject(errorParser(refreshErr));
      } finally {
        isRefreshing = false;
      }
    }

    const parsed = errorParser(error);

    if (isBrowser && !originalRequest.skipGlobalError) {
      if (status !== 401 || window.location.pathname.startsWith("/login")) {
        message.error(parsed.message);
      }
    }

    return Promise.reject(parsed);
  },
);

export default apiClient;
