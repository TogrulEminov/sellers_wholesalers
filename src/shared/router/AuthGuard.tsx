"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Spin } from "antd";
import { useAuthStore } from "@/stores/useAuthStore";
import { ROUTES } from "@/data/routes";
import { ForbiddenPage } from "@/shared/notfound/ForbiddenPage";
import type { UserRole } from "@/shared/api/enums";
import type { UserProfile } from "@/shared/api/types";

interface AuthGuardProps {

  /**
   * Boş buraxıldıqda istənilən daxil olmuş istifadəçiyə icazə verir (məs: /profile, /orders).
   * Rollar verildikdə (məs: [UserRole.SUPER_ADMIN]) yalnız həmin rollara icazə verir,
   * əks halda 403 Forbidden səhifəsini göstərir.
   */
  allowedRoles?: UserRole[];
  children: ReactNode;
}

export function hasRequiredRole(
  user: UserProfile | null,
  allowedRoles?: UserRole[],
): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  if (!user) return false;

  const userRoles: string[] = [];
  if (Array.isArray(user.roles)) {
    userRoles.push(...user.roles);
  }
  if (user.role) {
    userRoles.push(user.role);
  }

  return allowedRoles.some((role) => userRoles.includes(role));
}

export function AuthGuard({ allowedRoles, children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isInitialized, isLoading, initAuth } =
    useAuthStore();

  useEffect(() => {
    if (!isInitialized) {
      initAuth();
    }
  }, [isInitialized, initAuth]);

  useEffect(() => {
    if (isInitialized && !isLoading && !isAuthenticated) {
      const redirect = pathname ? `?redirect=${encodeURIComponent(pathname)}` : "";
      router.replace(`${ROUTES.login}${redirect}`);
    }
  }, [isInitialized, isLoading, isAuthenticated, pathname, router]);

  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  // Strict RBAC yoxlanışı (məs: SUPER_ADMIN tələb olunursa adi user 403 alır)
  if (!hasRequiredRole(user, allowedRoles)) {
    return <ForbiddenPage />;
  }

  return <>{children}</>;
}

export default AuthGuard;
