import type { MetadataRoute } from 'next';
import { getDatasetFacts, getStandardPageCodes } from '@/data';
import { standardPath } from '@/lib/format';
import { absoluteUrl } from '@/site.config';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [codes, facts] = await Promise.all([getStandardPageCodes(), getDatasetFacts()]);
  const paths = ['/', '/former/', '/about/', ...codes.map(standardPath)];
  return paths.map((p) => ({ url: absoluteUrl(p), lastModified: facts.dataBuilt }));
}
