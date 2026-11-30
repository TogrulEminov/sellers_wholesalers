 const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "";

export const ENV = {
  API_BASE_URL: apiBaseUrl || "/api/v1",
  HAS_API: Boolean(apiBaseUrl),
  APP_ENV: process.env.NODE_ENV || "development",
  IS_DEV: process.env.NODE_ENV === "development",
  IS_PROD: process.env.NODE_ENV === "production",
  DEFAULT_LANG: process.env.NEXT_PUBLIC_DEFAULT_LANG || "az",
} as const;
