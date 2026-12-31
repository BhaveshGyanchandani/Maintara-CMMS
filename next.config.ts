import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // D:\WebDev has its own lockfile; pin the root to this project.
  turbopack: { root: __dirname },
};

export default nextConfig;
