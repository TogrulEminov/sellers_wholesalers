import { apiClient } from "@/shared/api/axios";
import { API_ROUTES } from "@/shared/api/apiRoutes";
import { useAuthStore } from "@/stores/useAuthStore";
import type { ApiResponse, UserProfile } from "@/shared/api/types";

export interface UpdateProfileInput {
  name: string;
  lastName: string;
  phone: string;
  mobilePhone?: string;
  birthDate?: string | null;
}

export class ProfileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProfileError";
  }
}

export async function saveCustomerProfile(
  input: UpdateProfileInput,
): Promise<UserProfile> {
  const response = await apiClient.put<ApiResponse<UserProfile> | UserProfile>(
    API_ROUTES.users.profile,
    input,
  );
  const updated =
    response.data && typeof response.data === "object" && "data" in response.data
      ? (response.data as ApiResponse<UserProfile>).data
      : (response.data as UserProfile);

  useAuthStore.getState().updateUser(updated || input);
  return updated;
}

export async function changeCustomerPassword(
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  if (newPassword.length < 6) {
    throw new ProfileError("Yeni şifrə ən azı 6 simvol olmalıdır");
  }

  await apiClient.post(API_ROUTES.users.changePassword, {
    currentPassword,
    newPassword,
  });
}

export function getProfileFormValues(user: Partial<UserProfile>) {
  return {
    name: user.name ?? "",
    lastName: user.lastName ?? "",
    phone: user.phone ?? "",
    mobilePhone: user.mobilePhone ?? "",
    birthDate: user.birthDate ?? null,
  };
}
