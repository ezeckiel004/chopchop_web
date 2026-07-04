import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: [],
    unoptimized: true,
  },
  allowedDevOrigins: ["192.168.4.229"],
};

export default nextConfig;
