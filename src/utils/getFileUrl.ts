import { ENV } from "./env";

/**
 * Cloudflare R2 / S3 storage açarından və ya nisbi yoldan tam şəkil URL-i yaradır.
 * - Tam URL (`https://...`, `http://...`, `blob:...`, `data:...`) və ya yerli `/...` olduqda olduğu kimi qaytarır.
 * - R2 object key (`products/abc.webp` və ya `uuid`) olduqda `NEXT_PUBLIC_R2_PUBLIC_URL` ilə birləşdirir.
 */
export function getR2ImageUrl(pathOrKey?: string | null): string | null {
  if (!pathOrKey) return null;

  const trimmed = pathOrKey.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  const cleanKey = trimmed.replace(/^\/+/, "");

  if (ENV.R2_PUBLIC_URL) {
    return `${ENV.R2_PUBLIC_URL}/${cleanKey}`;
  }

  return `${ENV.API_BASE_URL.replace(/\/+$/, "")}/files/${cleanKey}`;
}

export function getFileUrl(pathOrId?: string | null): string {
  return getR2ImageUrl(pathOrId) ?? "/logo-png.png";
}

export default getFileUrl;
