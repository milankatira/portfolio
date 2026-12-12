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
  async redirects() {
    return [{ source: "/landing", destination: "/", permanent: true }];
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
