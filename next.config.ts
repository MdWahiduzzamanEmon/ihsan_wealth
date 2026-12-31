import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A small self-contained server for the Docker image.
  output: "standalone",
  // A sign-in that fails can come back to the home page; the sign-in page says what happened.
  async headers() {
    // Named after the words they read, so a kept copy is always right.
    return [{ source: "/audio/read/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  async redirects() {
    return [{ source: "/", has: [{ type: "query", key: "error_code" }], destination: "/auth/login", permanent: false }];
  },
};

export default nextConfig;
