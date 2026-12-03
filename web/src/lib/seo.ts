import type { Metadata } from 'next';
import type { BreadcrumbList, Dataset, LearningResource, WithContext } from 'schema-dts';
import { absoluteUrl, siteConfig } from '@/site.config';

/** Title, description, canonical URL and robots for one page. */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(path) },
    robots: siteConfig.indexable ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { title, description, url: absoluteUrl(path), siteName: siteConfig.name, type: 'website' },
  };
}

export type JsonLdDoc = WithContext<BreadcrumbList> | WithContext<Dataset> | WithContext<LearningResource>;

export function breadcrumbs(trail: Array<{ name: string; path: string }>): WithContext<BreadcrumbList> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      item: absoluteUrl(t.path),
    })),
  };
}

// ---------------------------------------------------------------- validation
// Checks the properties this site relies on. The build runs it on every block it renders
// (JsonLd throws) and again on the built HTML (scripts/check-build.ts).

const isUrl = (v: unknown) => typeof v === 'string' && /^https?:\/\/[^\s]+$/.test(v);
const isText = (v: unknown) => typeof v === 'string' && v.trim().length > 0;

export function validateJsonLd(doc: unknown): string[] {
  const errs: string[] = [];
  if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) return ['not a JSON object'];
  const d = doc as Record<string, unknown>;
  if (d['@context'] !== 'https://schema.org') errs.push('@context must be https://schema.org');
  switch (d['@type']) {
    case 'BreadcrumbList': {
      const list = d.itemListElement;
      if (!Array.isArray(list) || list.length === 0) {
        errs.push('BreadcrumbList.itemListElement must be a non-empty array');
        break;
      }
      list.forEach((el: Record<string, unknown>, i) => {
        if (el['@type'] !== 'ListItem') errs.push(`itemListElement[${i}] must be a ListItem`);
        if (el.position !== i + 1) errs.push(`itemListElement[${i}].position must be ${i + 1}`);
        if (!isText(el.name)) errs.push(`itemListElement[${i}].name is empty`);
        if (!isUrl(el.item)) errs.push(`itemListElement[${i}].item must be an absolute URL`);
      });
      break;
    }
    case 'Dataset': {
      for (const k of ['name', 'description']) if (!isText(d[k])) errs.push(`Dataset.${k} is empty`);
      if (typeof d.description === 'string' && (d.description.length < 50 || d.description.length > 5000)) {
        errs.push('Dataset.description must be 50 to 5000 characters');
      }
      if (!isUrl(d.url)) errs.push('Dataset.url must be an absolute URL');
      if (!isText(d.dateModified)) errs.push('Dataset.dateModified is empty');
      if (!Array.isArray(d.isBasedOn) || !d.isBasedOn.every(isUrl)) errs.push('Dataset.isBasedOn must be a list of URLs');
      break;
    }
    case 'LearningResource': {
      for (const k of ['name', 'description']) if (!isText(d[k])) errs.push(`LearningResource.${k} is empty`);
      if (!isUrl(d.url)) errs.push('LearningResource.url must be an absolute URL');
      const al = d.educationalAlignment as Record<string, unknown> | undefined;
      if (!al || al['@type'] !== 'AlignmentObject') errs.push('LearningResource.educationalAlignment must be an AlignmentObject');
      else {
        for (const k of ['alignmentType', 'educationalFramework', 'targetName', 'targetDescription']) {
          if (!isText(al[k])) errs.push(`educationalAlignment.${k} is empty`);
        }
        if (!isUrl(al.targetUrl)) errs.push('educationalAlignment.targetUrl must be an absolute URL');
      }
      break;
    }
    default:
      errs.push(`unexpected @type ${String(d['@type'])}`);
  }
  return errs;
}

export { siteConfig };
