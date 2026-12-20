import { notFound } from 'next/navigation';
import { Cluster, Heading, Link, Page, Stack, StandardCode } from '@qb/design-system';
import { getDatasetFacts, getSources, getStandardDetail, getStandardPageCodes } from '@/data';
import { JsonLd } from '@/components/JsonLd';
import { QuestionExplorer } from '@/components/QuestionExplorer';
import { SiteFooter } from '@/components/SiteFooter';
import { childrenSentence, standardPath, summarySentence } from '@/lib/format';
import { breadcrumbs, pageMetadata } from '@/lib/seo';
import { getQuestionImages } from '@/content';
import { absoluteUrl, siteConfig } from '@/site.config';

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getStandardPageCodes()).map((code) => ({ code }));
}

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props) {
  const { code } = await params;
  const d = await getStandardDetail(decodeURIComponent(code));
  if (!d) return {};
  return pageMetadata({
    title: `${d.standard.code} state test questions`,
    description: `${summarySentence(d.standard.code, d.own.totalAsked, d.own.released, d.own.years)} ${d.standard.shortDescription}`,
    path: standardPath(d.standard.code),
  });
}

export default async function StandardPage({ params }: Props) {
  const { code: raw } = await params;
  const d = await getStandardDetail(decodeURIComponent(raw));
  if (!d || d.standard.group === 'former') notFound();
  const [facts, sources, allImages] = await Promise.all([getDatasetFacts(), getSources(), getQuestionImages()]);
  // Private build only (decision 25): the images of this page's questions.
  const images = siteConfig.privateBuild
    ? Object.fromEntries([...d.own.rows, ...(d.withChildren?.rows ?? [])].flatMap((r) => (allImages.has(r.id) ? [[r.id, allImages.get(r.id)!]] : [])))
    : undefined;
  const s = d.standard;
  const childCodes = d.children.map((c) => c.code);
  const parent = s.parentCode;
  const yearPdfs = sources.releasedPdfs.filter((p) => d.own.rows.some((r) => r.year === p.year) || d.withChildren?.rows.some((r) => r.year === p.year));

  return (
    <>
      <Page>
        <JsonLd
          doc={breadcrumbs([
            { name: 'Standards', path: '/' },
            ...(parent ? [{ name: parent, path: standardPath(parent) }] : []),
            { name: s.code, path: standardPath(s.code) },
          ])}
        />
        <JsonLd
          doc={{
            '@context': 'https://schema.org',
            '@type': 'LearningResource',
            name: `New York State Grade 7 math test questions on ${s.code}`,
            description: summarySentence(s.code, d.own.totalAsked, d.own.released, d.own.years),
            url: absoluteUrl(standardPath(s.code)),
            inLanguage: 'en',
            isAccessibleForFree: true,
            learningResourceType: 'Assessment questions list',
            educationalLevel: 'Grade 7',
            dateModified: facts.dataBuilt,
            educationalAlignment: {
              '@type': 'AlignmentObject',
              alignmentType: 'assesses',
              educationalFramework: 'New York State Next Generation Mathematics Learning Standards',
              targetName: s.code,
              targetDescription: s.description,
              targetUrl: s.sourcePdfUrl,
            },
          }}
        />
        <Stack gap="md">
          <Heading level={1}>{s.code}</Heading>
          <p>{summarySentence(s.code, d.own.totalAsked, d.own.released, d.own.years)}</p>
          {d.withChildren ? (
            <p>{childrenSentence(s.code, childCodes, d.withChildren.totalAsked, d.withChildren.released, d.withChildren.years)}</p>
          ) : null}
        </Stack>
        <Stack as="section" gap="sm">
          <Heading level={2}>The standard</Heading>
          <p>{s.description}</p>
          <p>
            Cluster: {s.clusterHeading} Domain: {s.domainName}.
          </p>
          {parent ? (
            <p>
              Part of <Link href={standardPath(parent)}>{`standard ${parent}`}</Link>.
            </p>
          ) : null}
          {d.children.length ? (
            <Cluster gap="sm">
              <span>Sub-standards:</span>
              {d.children.map((c) => (
                <Link key={c.code} href={standardPath(c.code)}>
                  <StandardCode code={c.code} />
                </Link>
              ))}
            </Cluster>
          ) : null}
        </Stack>
        <QuestionExplorer
          code={s.code}
          childCodes={childCodes}
          own={{ years: d.own.years, rows: d.own.rows }}
          withChildren={d.withChildren ? { years: d.withChildren.years, rows: d.withChildren.rows } : null}
          headingLevel={2}
          pageInUrl
          images={images}
        />
      </Page>
      <SiteFooter
        dataBuilt={facts.dataBuilt}
        sources={[
          {
            href: s.sourcePdfUrl,
            label: `NYSED: Next Generation Mathematics Learning Standards (PDF, page ${s.sourcePage})`,
          },
          ...yearPdfs.map((p) => ({ href: p.url, label: `NYSED: ${p.year} Grade 7 released questions (PDF)` })),
          { href: sources.releasedIndexUrl, label: 'NYSED: released Grades 3-8 mathematics test questions' },
        ]}
      />
    </>
  );
}
