import { ENV } from "./env";

export function getFileUrl(pathOrId?: string | null): string {
  if (!pathOrId) return "/logo-png.png";

  if (
    pathOrId.startsWith("http://") ||
    pathOrId.startsWith("https://") ||
    pathOrId.startsWith("blob:") ||
    pathOrId.startsWith("/")
  ) {
    return pathOrId;
  }

  return `${ENV.API_BASE_URL}/files/${pathOrId}`;
}

export default getFileUrl;
