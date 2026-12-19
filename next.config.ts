import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Fotos de hasta 4 MB en recetas y comunidad (el límite de Vercel es 4,5 MB).
    serverActions: { bodySizeLimit: "4.5mb" },
  },
};

export default nextConfig;
