"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/useAuthStore";
import type { UserProfile } from "@/shared/api/types";

export function useAuth(): {
  isAuthenticated: boolean;
  user: UserProfile | null;
  loading: boolean;
  isInitialized: boolean;
  logout: () => void;
} {
  const { user, isAuthenticated, isLoading, isInitialized, initAuth, logout } =
    useAuthStore();

  useEffect(() => {
    if (!isInitialized) {
      initAuth();
    }
  }, [isInitialized, initAuth]);

  return {
    isAuthenticated,
    user,
    loading: isLoading && !isInitialized,
    isInitialized,
    logout,
  };
}

export default useAuth;
