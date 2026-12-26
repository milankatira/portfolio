import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  experimental: {
    optimizeCss: true,
    // app/api/**/route.go handlers (Go route handlers, experimental).
    goRoutes: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Remote sources are fetched and re-encoded on a cache miss; keep results 31 days.
    minimumCacheTTL: 2678400,
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.simpleicons.org",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
        pathname: "/gh/milankatira/**",
      },
    ],
  },
  async headers() {
    return [
      {
        // public/ files default to max-age=0. Not immutable: names aren't hashed.
        source: "/projects/:file*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
        ],
      },
    ];
  },
  async redirects() {
    return [{ source: "/landing", destination: "/", permanent: true }];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
