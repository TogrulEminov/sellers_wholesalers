import type { NextConfig } from "next";

const r2RemotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "**.r2.dev",
  },
  {
    protocol: "https",
    hostname: "**.r2.cloudflarestorage.com",
  },
];

// NEXT_PUBLIC_R2_PUBLIC_URL custom domain olduqda avtomatik Next Image whitelist-ə əlavə et
const customR2Url = process.env.NEXT_PUBLIC_R2_PUBLIC_URL?.trim();
if (customR2Url) {
  try {
    const parsed = new URL(customR2Url);
    r2RemotePatterns.push({
      protocol: parsed.protocol === "http:" ? "http" : "https",
      hostname: parsed.hostname,
      ...(parsed.port ? { port: parsed.port } : {}),
    });
  } catch {
    // Yanlış URL formatı olduqda build-i qırma
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: r2RemotePatterns,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
