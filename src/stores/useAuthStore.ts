"use client";

import { create } from "zustand";
import { ENV } from "@/utils/env";
import { API_ROUTES } from "@/shared/api/apiRoutes";
import {
  apiClient,
  registerUnauthorizedHandler,
  type CustomAxiosRequestConfig,
} from "@/shared/api/axios";
import type { ApiResponse, UserProfile } from "@/shared/api/types";

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;

  setAuth: (user: UserProfile) => void;
  updateUser: (partialUser: Partial<UserProfile>) => void;
  logout: () => void;
  fetchCurrentUser: () => Promise<UserProfile | null>;
  initAuth: () => Promise<UserProfile | null>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,

  setAuth: (user) => {
    set({
      user,
      isAuthenticated: true,
      isLoading: false,
      isInitialized: true,
    });
  },

  updateUser: (partialUser) => {
    const currentUser = get().user;
    if (!currentUser) return;
    set({ user: { ...currentUser, ...partialUser } });
  },

  logout: () => {
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: true,
    });
  },

  fetchCurrentUser: async () => {
    // Backend API URL hələ təyin edilməyibsə 404 sorğusu atma
    if (!ENV.HAS_API) {
      set({ isLoading: false, isInitialized: true });
      return get().user;
    }

    try {
      set({ isLoading: true });
      const response = await apiClient.get<ApiResponse<UserProfile> | UserProfile>(
        API_ROUTES.users.me,
        { skipGlobalError: true } as CustomAxiosRequestConfig,
      );

      const resData = response.data;
      const user: UserProfile | null =
        resData && typeof resData === "object" && "data" in resData
          ? (resData as ApiResponse<UserProfile>).data
          : (resData as UserProfile);

      if (user && user.id) {
        set({ user, isAuthenticated: true, isInitialized: true });
        return user;
      }

      get().logout();
      return null;
    } catch {
      get().logout();
      return null;
    } finally {
      set({ isLoading: false, isInitialized: true });
    }
  },

  initAuth: async () => {
    if (get().isInitialized) return get().user;
    return get().fetchCurrentUser();
  },
}));

registerUnauthorizedHandler(() => {
  useAuthStore.getState().logout();
});

export default useAuthStore;
