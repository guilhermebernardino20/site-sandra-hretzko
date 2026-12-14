import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // os modelos 3D quase nunca mudam: quem volta ao site não precisa baixar de novo
  async headers() {
    return [{ source: "/3d/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }] }];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
