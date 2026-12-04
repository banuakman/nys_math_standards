import { Heading, Link, Page, Stack } from '@qb/design-system';
import { getDatasetFacts, getMappingFacts, getSources, getYearTotals } from '@/data';
import { JsonLd } from '@/components/JsonLd';
import { SiteFooter } from '@/components/SiteFooter';
import { YearTotalsTable } from '@/components/YearTotalsTable';
import { longDate } from '@/lib/format';
import { breadcrumbs, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'About the data',
  description:
    'Where the question data comes from, how much of each New York State Grade 7 math test NYSED released, how full-test counts and standard codes were obtained, and when the data was last built.',
  path: '/about/',
});

function list(xs: Array<number | string>): string {
  return xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : String(xs[0] ?? '');
}

export default async function AboutPage() {
  const [facts, sources, totals, mapping] = await Promise.all([getDatasetFacts(), getSources(), getYearTotals(), getMappingFacts()]);
  const usable = totals.filter((t) => t.scored !== null);
  const scoredSum = usable.reduce((n, t) => n + t.scored!, 0);
  const releasedInUsable = usable.reduce((n, t) => n + t.released, 0);
  const share = Math.round((releasedInUsable / scoredSum) * 100);
  const mapYears = sources.mapPdfs.map((m) => m.year);
  const itemMapYears = mapYears.filter((y) => y <= 2015);
  const reportYears = mapYears.filter((y) => y > 2015);

  return (
    <>
      <Page>
        <JsonLd
          doc={breadcrumbs([
            { name: 'Standards', path: '/' },
            { name: 'About the data', path: '/about/' },
          ])}
        />
        <Heading level={1}>About the data</Heading>

        <Stack as="section" gap="sm">
          <Heading level={2}>Where the data comes from</Heading>
          <p>
            Every question comes from the released-questions PDFs that the New York State Education Department (NYSED)
            publishes for the Grade 7 mathematics test, {facts.years[0]} to {facts.years.at(-1)} (there was no test in
            2020). From 2016 each released PDF ends with a map that gives every released question&apos;s standard, type,
            points and, in most years, percent correct; for 2013 to 2015 the standard is printed with each question. The standards themselves come from NYSED&apos;s Next Generation Mathematics Learning
            Standards. This site links to NYSED&apos;s PDFs and does not host them.
          </p>
        </Stack>

        <Stack as="section" gap="sm">
          <Heading level={2}>NYSED releases only part of each test</Heading>
          <p>
            NYSED does not release every question. In the {usable.length} years with a usable full-test map, it released{' '}
            {releasedInUsable} of {scoredSum} scored questions (about {share}%). That is why question numbers skip, and
            why each standard shows two counts: questions asked on the whole test, and questions released.
          </p>
          <YearTotalsTable totals={totals} />
        </Stack>

        <Stack as="section" gap="sm">
          <Heading level={2}>How the full-test counts were obtained</Heading>
          <p>
            Full-test counts come from NYSED&apos;s operational item maps, which list every scored question on the test
            with its standard: the separate item-map PDFs for {list(itemMapYears)}, and the yearly Grades 3-8 technical
            reports for {list(reportYears)}. For {list(facts.releasedOnlyYears)} only released questions are counted:
          </p>
          <Stack as="ul" gap="xs">
            {totals
              .filter((t) => t.releasedOnlyReason)
              .map((t) => (
                <li key={t.year}>
                  {t.year}: {t.releasedOnlyReason}
                </li>
              ))}
          </Stack>
        </Stack>

        <Stack as="section" gap="sm">
          <Heading level={2}>How older standard codes were mapped</Heading>
          <p>
            Tests up to {mapping.lastCommonCoreYear} printed Common Core codes; from {mapping.firstNextGenerationYear} they
            print Next Generation codes. Each Common Core code is shown under its equivalent Next Generation standard, using
            NYSED&apos;s standards crosswalks, and the original code is always shown beside it. For the{' '}
            {mapping.reviewedStandards} Common Core standards with no clean one-to-one equivalent, a math teacher reviewed
            each one ({mapping.reviewDates.map(longDate).join(', ')}) and chose the Next Generation standard, or kept it as a{' '}
            <Link href="/former/">former standard</Link>.
          </p>
        </Stack>

        <Stack as="section" gap="sm">
          <Heading level={2}>Percent correct</Heading>
          <p>
            Percent correct is NYSED&apos;s P-value shown as a percentage. NYSED published none for{' '}
            {list(facts.yearsWithoutPValues)}, so those years show a dash. For 2015 constructed-response questions, the
            percentage is calculated for this site as average points earned divided by points possible, and is marked
            &quot;Calculated&quot;.
          </p>
        </Stack>

        <Stack as="section" gap="sm">
          <Heading level={2}>When the data was built</Heading>
          <p>
            The data was last built on <time dateTime={facts.dataBuilt}>{longDate(facts.dataBuilt)}</time>. Every count on
            this site is computed from it when the site is built.
          </p>
        </Stack>
      </Page>
      <SiteFooter
        dataBuilt={facts.dataBuilt}
        sources={[
          { href: sources.releasedIndexUrl, label: 'NYSED: released Grades 3-8 mathematics test questions' },
          { href: sources.standardsPdfUrl, label: 'NYSED: Next Generation Mathematics Learning Standards (PDF)' },
          ...sources.crosswalkPdfUrls.map((u) => ({ href: u, label: `NYSED: standards crosswalk (PDF, ${u.split('/').pop()})` })),
          ...sources.mapPdfs.map((m) => ({
            href: m.url,
            label: `NYSED: ${m.year} ${m.year <= 2015 ? 'item map' : 'Grades 3-8 technical report'} (PDF)`,
          })),
        ]}
      />
    </>
  );
}
