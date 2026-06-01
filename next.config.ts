import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: "https://plinko-be-stanish.fly.dev/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;
