import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Baked into the client bundle, and compared with /api/version to notice new deploys.
  env: { NEXT_PUBLIC_APP_VERSION: process.env.VERCEL_GIT_COMMIT_SHA ?? 'dev' },
  async redirects() {
    return [
      { source: '/pizzerias', destination: '/pizzerie', permanent: true },
      { source: '/login', destination: '/accedi', permanent: true },
      { source: '/profile', destination: '/profilo', permanent: true },
      { source: '/agenda', destination: '/eventi', permanent: true },
      { source: '/planner', destination: '/eventi', permanent: true },
      { source: '/visits', destination: '/eventi', permanent: true },
      { source: '/visits/:id', destination: '/eventi/:id', permanent: true },
    ]
  },
};

export default nextConfig;
