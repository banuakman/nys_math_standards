import type { NextConfig } from 'next';

// Fully static output for Vercel: every page is HTML built from /data at build time.
// No server code, no API routes, no environment variables.
// The private build (decision 25) also builds files named page.private.tsx (the study sheet).
const privateBuild = Boolean(process.env.QB_QUESTION_CONTENT);

const nextConfig: NextConfig = {
  output: 'export',
  pageExtensions: privateBuild ? ['private.tsx', 'tsx', 'ts'] : ['tsx', 'ts'],
  trailingSlash: true,
  transpilePackages: ['@qb/design-system'],
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
