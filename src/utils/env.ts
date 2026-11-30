/**
 * Mərkəzi mühit dəyişənləri (.env)
 * NEXT_PUBLIC_API_BASE_URL təyin edilmədikdə HAS_API=false olur və
 * konsolda 404 xətaları yaratmadan lokal JSON fallback rejimi işləyir.
 */
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() || "";
const r2PublicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.trim() || "";

export const ENV = {
  API_BASE_URL: apiBaseUrl || "/api/v1",
  R2_PUBLIC_URL: r2PublicUrl.replace(/\/+$/, ""),
  HAS_API: Boolean(apiBaseUrl),
  APP_ENV: process.env.NODE_ENV || "development",
  IS_DEV: process.env.NODE_ENV === "development",
  IS_PROD: process.env.NODE_ENV === "production",
  DEFAULT_LANG: process.env.NEXT_PUBLIC_DEFAULT_LANG || "az",
} as const;
