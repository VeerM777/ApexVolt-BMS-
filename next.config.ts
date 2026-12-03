import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["ws"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
