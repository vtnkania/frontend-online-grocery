import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return ["/login", "/register"].map((source) => ({
      source,
      headers: [
        {
          key: "Cross-Origin-Opener-Policy",
          value: "same-origin-allow-popups",
        },
      ],
    }));
  },
};

export default nextConfig;
