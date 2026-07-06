import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: [],
    unoptimized: true,
  },
  allowedDevOrigins: ["192.168.4.229", "192.168.100.7"],
};

export default nextConfig;
