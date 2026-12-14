import type { NextConfig } from "next";

// Tour photos are served from Cloudflare R2 (public bucket or custom domain).
const r2Url = process.env.NEXT_PUBLIC_R2_PUBLIC_URL ? new URL(process.env.NEXT_PUBLIC_R2_PUBLIC_URL) : null;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: r2Url
      ? [{ protocol: r2Url.protocol.replace(":", "") as "https" | "http", hostname: r2Url.hostname }]
      : [],
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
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
