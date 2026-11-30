import type { AxiosError } from "axios";
import type { ApiErrorResponse, ParsedApiError } from "./types";

export function errorParser(error: unknown): ParsedApiError {
  const fallbackMessage =
    "Xəta baş verdi. Zəhmət olmasa bir az sonra yenidən cəhd edin.";

  if (!error) {
    return {
      message: fallbackMessage,
      fieldErrors: {},
    };
  }

  const axiosError = error as AxiosError<ApiErrorResponse>;
  const statusCode = axiosError.response?.status;
  const data = axiosError.response?.data;

  const fieldErrors: Record<string, string> = {};

  if (!data) {
    return {
      message: axiosError.message || fallbackMessage,
      statusCode,
      fieldErrors: {},
      raw: error,
    };
  }

  if (Array.isArray(data.errors)) {
    for (const item of data.errors) {
      if (item && typeof item === "object" && "field" in item && "message" in item) {
        fieldErrors[item.field] = String(item.message);
      }
    }
  }

  if (data.errors && typeof data.errors === "object" && !Array.isArray(data.errors)) {
    for (const [key, value] of Object.entries(data.errors)) {
      if (Array.isArray(value)) {
        fieldErrors[key] = value.filter(Boolean).join(". ");
      } else if (typeof value === "string") {
        fieldErrors[key] = value;
      }
    }
  }

  if (data.validationErrors && typeof data.validationErrors === "object") {
    for (const [key, value] of Object.entries(data.validationErrors)) {
      if (typeof value === "string") {
        fieldErrors[key] = value;
      }
    }
  }

  let primaryMessage = data.message || data.error;

  if (Array.isArray(primaryMessage)) {
    primaryMessage = primaryMessage.join(", ");
  }

  if (!primaryMessage) {
    if (statusCode === 400) primaryMessage = "Daxil edilən məlumatlar düzgün deyil";
    else if (statusCode === 401) primaryMessage = "Sessiyanızın vaxtı bitib";
    else if (statusCode === 403) primaryMessage = "Bu əməliyyat üçün icazəniz yoxdur";
    else if (statusCode === 404) primaryMessage = "Məlumat tapılmadı";
    else if (statusCode === 500) primaryMessage = "Daxili server xətası baş verdi";
    else primaryMessage = fallbackMessage;
  }

  return {
    message: String(primaryMessage),
    statusCode,
    fieldErrors,
    raw: error,
  };
}
