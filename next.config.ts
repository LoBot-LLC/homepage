import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The sandboxed/remote preview runs the dev server behind a proxied host, so
  // Next.js needs to trust that origin for HMR + dev overlay resources.
  allowedDevOrigins: ["*.e2b.app", "*.arena.ai", "localhost", "127.0.0.1"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
