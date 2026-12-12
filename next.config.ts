import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Avatares dos usuários de teste vêm da DummyJSON.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "dummyjson.com", pathname: "/icon/**" }],
  },
};

export default nextConfig;
