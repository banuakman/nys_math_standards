import type { MetadataRoute } from 'next';
import { absoluteUrl, siteConfig } from '@/site.config';

export const dynamic = 'force-static';

// Search and AI crawlers allowed when the site is public. Flipping siteConfig.indexable is the only change needed.
const CRAWLERS = ['*', 'Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot'];

export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.indexable) {
    return { rules: [{ userAgent: '*', disallow: '/' }] };
  }
  return {
    rules: CRAWLERS.map((userAgent) => ({ userAgent, allow: '/' })),
    sitemap: absoluteUrl('/sitemap.xml'),
  };
}
