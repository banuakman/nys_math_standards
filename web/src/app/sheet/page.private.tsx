// Study sheet: built in the private build only (decision 25; next.config.ts pageExtensions).
import { Page, PrintRegion } from '@qb/design-system';
import { getDatasetFacts, getSheetItems, getSources } from '@/data';
import { getQuestionImages } from '@/content';
import { JsonLd } from '@/components/JsonLd';
import { SiteFooter } from '@/components/SiteFooter';
import { StudySheet, type SheetEntry } from '@/components/StudySheet';
import { breadcrumbs, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Study sheet',
  description: 'The released New York State Grade 7 math test questions picked for a study sheet, ready to print or save as a PDF.',
  path: '/sheet/',
});

export default async function SheetPage() {
  const [items, images, facts, sources] = await Promise.all([getSheetItems(), getQuestionImages(), getDatasetFacts(), getSources()]);
  const entries: SheetEntry[] = items.flatMap((it) => {
    const image = images.get(it.id);
    return image ? [{ ...it, image }] : [];
  });
  return (
    <>
      <Page>
        <JsonLd
          doc={breadcrumbs([
            { name: 'Standards', path: '/' },
            { name: 'Study sheet', path: '/sheet/' },
          ])}
        />
        <StudySheet entries={entries} />
      </Page>
      <PrintRegion print="hide">
        <SiteFooter
          dataBuilt={facts.dataBuilt}
          sources={[{ href: sources.releasedIndexUrl, label: 'NYSED: released Grades 3-8 mathematics test questions' }]}
        />
      </PrintRegion>
    </>
  );
}
