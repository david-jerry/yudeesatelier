import type { NextConfig } from "next";

// Public preview hostname (cloudflared tunnel -> localhost:3100).
const PREVIEW_HOST = "yudees.jeremiahdavid.online";

/**
 * Content-Security-Policy (production only: dev needs eval for hot reload).
 * Scripts keep 'unsafe-inline' because Next's inline bootstrap needs it without nonces,
 * which would force every page to render dynamically. Everything else is closed down:
 * no framing, no plugins, no foreign forms, and network calls only to hosts we use.
 * vercel.live is the toolbar Vercel injects on preview deployments.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://vercel.live",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://res.cloudinary.com https://ui-avatars.com https://images.unsplash.com https://placehold.co https://picsum.photos https://fastly.picsum.photos https://via.placeholder.com https://vercel.live https://vercel.com",
  "font-src 'self' data: https://vercel.live",
  "connect-src 'self' https://api.cloudinary.com https://vercel.live wss://ws-us3.pusher.com",
  "media-src 'self' blob:",
  "worker-src 'self' blob:",
  "frame-src https://vercel.live",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: CSP }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  allowedDevOrigins: [PREVIEW_HOST],
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
      allowedOrigins: [PREVIEW_HOST],
    },
  },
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
