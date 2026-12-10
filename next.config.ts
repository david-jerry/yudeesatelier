import type { NextConfig } from "next";

// Public preview hostname (cloudflared tunnel -> localhost:3100).
const PREVIEW_HOST = "yudees.jeremiahdavid.online";

const nextConfig: NextConfig = {
  allowedDevOrigins: [PREVIEW_HOST],
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
      allowedOrigins: [PREVIEW_HOST],
    },
  },
  /* config options here */
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
