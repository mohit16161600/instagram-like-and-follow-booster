import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project so Turbopack doesn't pick up a
  // stale lockfile from a parent directory (e.g. C:\xampp\htdocs).
  turbopack: {
    root: path.resolve(__dirname),
  },
  poweredByHeader: false,
  reactStrictMode: true,
  // One address for search engines and people: the default Vercel address forwards to the real one.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "instagram-like-and-follow-booster.vercel.app" }],
        destination: "https://insta.mohitkoli.in/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
      },
    ];

    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
