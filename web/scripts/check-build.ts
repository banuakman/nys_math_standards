// Runs after `next build` on the static output in out/. Fails the build if any page:
//   - has a JSON-LD block that does not parse or fails validateJsonLd,
//   - lacks a BreadcrumbList, or the home/standard pages lack their Dataset/LearningResource,
//   - does not have exactly one h1, a title, a meta description and a canonical URL,
//   - repeats another page's title or description,
//   - disagrees with siteConfig.indexable (noindex tags, robots.txt).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateJsonLd } from '../src/lib/seo';
import { siteConfig } from '../src/site.config';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'out');
const pages = (function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    // _next holds assets; 404 and _not-found are the error page, not a page of the site.
    if (statSync(p).isDirectory()) return ['_next', '404', '_not-found'].includes(n) ? [] : walk(p);
    return n === 'index.html' ? [p] : [];
  });
})(OUT);

const fails: string[] = [];
const titles = new Map<string, string>();
const descriptions = new Map<string, string>();
const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

for (const file of pages) {
  const rel = '/' + path.relative(OUT, path.dirname(file)).split(path.sep).join('/');
  const page = rel === '/' ? '/' : rel + '/';
  const html = readFileSync(file, 'utf8');
  const fail = (m: string) => fails.push(`${page}: ${m}`);

  const types: string[] = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const doc = JSON.parse(m[1]!);
      types.push(doc['@type']);
      for (const e of validateJsonLd(doc)) fail(`JSON-LD ${doc['@type']}: ${e}`);
    } catch (e) {
      fail(`JSON-LD does not parse: ${(e as Error).message}`);
    }
  }
  if (!types.includes('BreadcrumbList')) fail('no BreadcrumbList JSON-LD');
  if (page === '/' && !types.includes('Dataset')) fail('home page has no Dataset JSON-LD');
  if (page.startsWith('/standard/') && !types.includes('LearningResource')) fail('no LearningResource JSON-LD');

  const h1s = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s !== 1) fail(`${h1s} h1 elements`);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title) fail('no <title>');
  if (!desc) fail('no meta description');
  if (title && titles.has(title)) fail(`title repeats ${titles.get(title)}`);
  if (desc && descriptions.has(desc)) fail(`description repeats ${descriptions.get(desc)}`);
  if (title) titles.set(decode(title), page);
  if (desc) descriptions.set(decode(desc), page);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (canonical !== new URL(page, siteConfig.baseUrl + '/').toString()) fail(`canonical is ${canonical}`);
  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (noindex === siteConfig.indexable) fail(siteConfig.indexable ? 'has noindex but the site is indexable' : 'missing noindex');
}

const robots = readFileSync(path.join(OUT, 'robots.txt'), 'utf8');
if (!siteConfig.indexable && !/User-Agent: \*\nDisallow: \/\n/.test(robots)) fails.push('robots.txt must disallow everything');
if (siteConfig.indexable && /Disallow: \/\n/.test(robots)) fails.push('robots.txt disallows crawling but the site is indexable');

if (fails.length) {
  for (const f of fails) console.error('FAIL ' + f);
  process.exit(1);
}
console.log(`PASS ${pages.length} built pages: JSON-LD valid, one h1, unique title and description, canonical, robots match indexable=${siteConfig.indexable}`);
