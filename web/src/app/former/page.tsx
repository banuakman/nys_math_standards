import { Heading, Link, Page, Stack, StandardCode } from '@qb/design-system';
import { getDatasetFacts, getFormerStandards, getSources } from '@/data';
import { JsonLd } from '@/components/JsonLd';
import { QuestionExplorer } from '@/components/QuestionExplorer';
import { SiteFooter } from '@/components/SiteFooter';
import { formerAnchor, summarySentence } from '@/lib/format';
import { breadcrumbs, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Former Grade 7 standards and their test questions',
  description:
    'The Common Core standards tested on New York State Grade 7 math tests before 2023 that are no longer Grade 7 standards, why each was removed, and their released questions.',
  path: '/former/',
});

export default async function FormerPage() {
  const [formers, facts, sources] = await Promise.all([getFormerStandards(), getDatasetFacts(), getSources()]);
  const crosswalks = [...new Map(formers.map((d) => [d.standard.sourcePdfUrl, d.standard])).values()];

  return (
    <>
      <Page>
        <JsonLd
          doc={breadcrumbs([
            { name: 'Standards', path: '/' },
            { name: 'Former standards', path: '/former/' },
          ])}
        />
        <Stack gap="md">
          <Heading level={1}>Former Grade 7 standards</Heading>
          <p>
            These {formers.length} Common Core standards were tested on Grade 7 tests before 2023 and are not part of
            Grade 7 in the Next Generation standards. Their questions stay listed here under the Common Core code.
          </p>
        </Stack>
        {formers.map((d) => {
          const s = d.standard;
          return (
            <section id={formerAnchor(s.code)} key={s.code}>
              <Stack gap="xl">
                <Stack gap="sm">
                  <Heading level={2}>
                    <StandardCode code={s.code} former />
                  </Heading>
                  <p>{summarySentence(s.code, d.own.totalAsked, d.own.released, d.own.years)}</p>
                  <p>Common Core description: {s.description}</p>
                  {s.removalNote ? <p>Why it was removed: {s.removalNote}</p> : null}
                  <p>
                    Source:{' '}
                    <Link href={s.sourcePdfUrl} external>
                      {`NYSED Grade ${s.grade} standards crosswalk (PDF, page ${s.sourcePage})`}
                    </Link>
                  </p>
                </Stack>
                <QuestionExplorer code={s.code} childCodes={[]} own={{ years: d.own.years, rows: d.own.rows }} withChildren={null} headingLevel={3} />
              </Stack>
            </section>
          );
        })}
      </Page>
      <SiteFooter
        dataBuilt={facts.dataBuilt}
        sources={[
          ...crosswalks.map((s) => ({ href: s.sourcePdfUrl, label: `NYSED: Grade ${s.grade} standards crosswalk (PDF)` })),
          { href: sources.releasedIndexUrl, label: 'NYSED: released Grades 3-8 mathematics test questions' },
        ]}
      />
    </>
  );
}
