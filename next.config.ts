import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the workspace root — there's a stray package-lock.json in a parent dir.
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
