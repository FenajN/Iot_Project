import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/:path*", // Catch-all for all routes
        destination: "/user/:path*", // Forward to /user/{path}
      },
    ];
  },
};

export default nextConfig;
