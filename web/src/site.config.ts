// The one place for the site's identity and visibility. Nothing else hard-codes these.
// To go public: set name, tagline and baseUrl, then set indexable to true. That is the
// only change needed: robots.txt, the noindex tags, canonical URLs, the sitemap and
// llms.txt all read from here.
export const siteConfig = {
  /** Placeholder name until the site is named. */
  name: 'Question Bank',
  tagline: 'Released New York State Grade 7 math test questions, by learning standard.',
  /** Absolute origin, no trailing slash. Used for canonical URLs, the sitemap and JSON-LD. */
  baseUrl: 'https://question-bank.example.org',
  /** false: robots.txt disallows everything and every page has noindex. */
  indexable: false,
} as const;

/** An absolute URL on this site for a path such as "/standard/NY-7.RP.2/". */
export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.baseUrl + '/').toString();
}
