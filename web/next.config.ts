import type { NextConfig } from 'next';

// Fully static output for Vercel: every page is HTML built from /data at build time.
// No server code, no API routes, no environment variables.
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  transpilePackages: ['@qb/design-system'],
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
