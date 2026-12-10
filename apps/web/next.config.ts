import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  poweredByHeader: false,

  compress: true,

  productionBrowserSourceMaps: false,

  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 3600
  },

  experimental: {
    optimizePackageImports: ["lucide-react"]
  },

  logging: {
    fetches: {
      fullUrl: false
    }
  }
};

export default nextConfig;
