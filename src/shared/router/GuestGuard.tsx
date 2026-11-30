"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Spin } from "antd";
import { useAuthStore } from "@/stores/useAuthStore";
import { ROUTES } from "@/data/routes";

interface GuestGuardProps {
  children: ReactNode;
}

/**
 * Login səhifəsi üçün GuestGuard.
 * İstifadəçi artıq daxil olubsa (/users/me aktivdirsə),
 * login səhifəsinə girməyə ehtiyac qalmır — avtomatik redirect və ya ana səhifəyə yönləndirilir.
 */
export function GuestGuard({ children }: GuestGuardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isInitialized, isLoading, initAuth } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) {
      initAuth();
    }
  }, [isInitialized, initAuth]);

  useEffect(() => {
    if (isInitialized && isAuthenticated) {
      const redirect = searchParams.get("redirect");
      const safeTarget =
        redirect && redirect.startsWith("/") && !redirect.startsWith("//")
          ? redirect
          : ROUTES.home;
      router.replace(safeTarget);
    }
  }, [isInitialized, isAuthenticated, searchParams, router]);

  if (!isInitialized || isLoading || isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-cream">
        <Spin size="large" />
      </div>
    );
  }

  return <>{children}</>;
}

export default GuestGuard;
