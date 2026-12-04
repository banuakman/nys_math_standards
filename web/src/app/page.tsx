import { Heading, Page, Stack } from '@qb/design-system';
import { getDatasetFacts, getSources, getStandardSummaries, type StandardSummary } from '@/data';
import { JsonLd } from '@/components/JsonLd';
import { SiteFooter } from '@/components/SiteFooter';
import { StandardsBrowser, type BrowserGroup, type BrowserRow } from '@/components/StandardsBrowser';
import { formerAnchor, standardPath } from '@/lib/format';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { absoluteUrl, siteConfig } from '@/site.config';

export const metadata = pageMetadata({
  title: 'New York State Grade 7 math standards and their test questions',
  description:
    'Every Grade 7 New York State math learning standard with how many state test questions were asked on it from 2013 to 2026, and links to the released questions.',
  path: '/',
});

function row(s: StandardSummary): BrowserRow {
  return {
    code: s.code,
    href: s.group === 'former' ? `/former/#${formerAnchor(s.code)}` : standardPath(s.code),
    former: s.group === 'former',
    shortDescription: s.shortDescription,
    totalAsked: s.totalAsked,
    released: s.released,
  };
}

function yearList(years: number[]): string {
  return years.length > 1 ? `${years.slice(0, -1).join(', ')} and ${years.at(-1)}` : String(years[0]);
}

export default async function HomePage() {
  const [summaries, facts, sources] = await Promise.all([getStandardSummaries(), getDatasetFacts(), getSources()]);
  const grade7 = summaries.filter((s) => s.group === 'grade7');
  const domains = [...new Map(grade7.map((s) => [s.domainCode, s.domainName]))];
  const first = facts.years[0]!;
  const last = facts.years.at(-1)!;

  const groups: BrowserGroup[] = [
    {
      id: 'grade-7',
      heading: 'Grade 7 standards',
      intro: `The ${grade7.length} Grade 7 Next Generation standards, by domain.`,
      sections: domains.map(([code, name]) => ({
        heading: name,
        caption: `Grade 7 standards in ${name}`,
        rows: grade7.filter((s) => s.domainCode === code).map(row),
      })),
    },
    {
      id: 'grade-6',
      heading: 'Grade 6 standards tested on Grade 7 tests',
      intro:
        'Some Grade 7 test questions were mapped to a Grade 6 standard, and four Common Core Grade 7 statistics and probability standards are Grade 6 standards in the Next Generation standards.',
      sections: [
        {
          heading: null,
          caption: 'Grade 6 standards with questions on Grade 7 tests',
          rows: summaries.filter((s) => s.group === 'grade6').map(row),
        },
      ],
    },
    {
      id: 'former',
      heading: 'Former standards',
      intro: 'Common Core standards tested before 2023 that are no longer in Grade 7. They keep their Common Core code.',
      sections: [{ heading: null, caption: 'Former Grade 7 standards', rows: summaries.filter((s) => s.group === 'former').map(row) }],
    },
  ];

  return (
    <>
      <Page>
        <JsonLd doc={breadcrumbs([{ name: 'Standards', path: '/' }])} />
        <JsonLd
          doc={{
            '@context': 'https://schema.org',
            '@type': 'Dataset',
            name: `${siteConfig.name}: New York State Grade 7 math test questions by learning standard`,
            description: `For each New York State Grade 7 math learning standard, how many questions the state test asked on it each year from ${first} to ${last}, and the ${facts.releasedQuestions} released questions with their year, question number, type, points and percent correct.`,
            url: absoluteUrl('/'),
            dateModified: facts.dataBuilt,
            isAccessibleForFree: true,
            inLanguage: 'en',
            temporalCoverage: `${first}/${last}`,
            spatialCoverage: { '@type': 'Place', name: 'New York State' },
            isBasedOn: [sources.releasedIndexUrl, sources.standardsPdfUrl],
            license: 'https://opensource.org/license/mit',
          }}
        />
        <Stack gap="md">
          <Heading level={1}>Grade 7 math standards and the state test questions asked on them</Heading>
          <p>{siteConfig.tagline}</p>
          <p>
            Pick a standard to see every released question on it from {first} to {last}. &quot;Questions asked&quot;
            counts the whole test: scored questions from NYSED&apos;s full-test maps, and released questions only for{' '}
            {yearList(facts.releasedOnlyYears)}, when no matching map exists. &quot;Released&quot; counts the questions
            NYSED published. Standards with no questions are shown in grey.
          </p>
        </Stack>
        <StandardsBrowser groups={groups} />
      </Page>
      <SiteFooter
        dataBuilt={facts.dataBuilt}
        sources={[
          { href: sources.releasedIndexUrl, label: 'NYSED: released Grades 3-8 mathematics test questions' },
          { href: sources.standardsPdfUrl, label: 'NYSED: Next Generation Mathematics Learning Standards (PDF)' },
        ]}
      />
    </>
  );
}
