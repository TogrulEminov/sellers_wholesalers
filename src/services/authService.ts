import { apiClient, type CustomAxiosRequestConfig } from "@/shared/api/axios";
import { API_ROUTES } from "@/shared/api/apiRoutes";
import { useAuthStore } from "@/stores/useAuthStore";
import type { UserProfile } from "@/shared/api/types";

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}

export async function sendOtp(phone: string): Promise<{ displayPhone: string }> {
  const cleanPhone = phone.trim();
  if (!cleanPhone) {
    throw new AuthError("Telefon nömrəsi daxil edin");
  }

  await apiClient.post(API_ROUTES.auth.sendOtp, {
    phone: cleanPhone,
  });

  return { displayPhone: cleanPhone };
}

export async function verifyOtp(phone: string, otp: string): Promise<void> {
  const cleanPhone = phone.trim();
  await apiClient.post(API_ROUTES.auth.verifyOtp, {
    phone: cleanPhone,
    code: otp.trim(),
  });
}

/**
 * Giriş sorğusu.
 * Backend HTTP-Only Cookie təyin edir (withCredentials: true),
 * ardınca istifadəçi məlumatları birbaşa /users/me üzərindən yüklənir.
 */
export async function login(phone: string, password: string): Promise<UserProfile> {
  const cleanPhone = phone.trim();

  await apiClient.post(API_ROUTES.auth.login, {
    phone: cleanPhone,
    password,
  });

  const me = await useAuthStore.getState().fetchCurrentUser();
  if (!me) {
    throw new AuthError("İstifadəçi məlumatları yüklənə bilmədi");
  }
  return me;
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post(
      API_ROUTES.auth.logout,
      {},
      { skipGlobalError: true } as CustomAxiosRequestConfig,
    );
  } catch {
    // Səssiz keç
  } finally {
    useAuthStore.getState().logout();
  }
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  return useAuthStore.getState().fetchCurrentUser();
}
