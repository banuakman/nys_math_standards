// llms.txt: a plain-text guide to the site for AI tools, generated from the data at build time.
// force-static makes this a file in the static export, not server code.
import { getDatasetFacts, getStandardSummaries } from '@/data';
import { formerAnchor, longDate, standardPath } from '@/lib/format';
import { absoluteUrl, siteConfig } from '@/site.config';

export const dynamic = 'force-static';

export async function GET() {
  const [summaries, facts] = await Promise.all([getStandardSummaries(), getDatasetFacts()]);
  const line = (s: (typeof summaries)[number]) => {
    const url = s.group === 'former' ? absoluteUrl(`/former/#${formerAnchor(s.code)}`) : absoluteUrl(standardPath(s.code));
    return `- [${s.code}](${url}): ${s.shortDescription} Asked ${s.totalAsked} times; ${s.released} released.`;
  };
  const section = (title: string, group: string) => [`## ${title}`, '', ...summaries.filter((s) => s.group === group).map(line), ''];
  const body = [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.tagline} For each New York State Grade 7 math learning standard: how many questions the state test asked on it each year from ${facts.years[0]} to ${facts.years.at(-1)}, and the ${facts.releasedQuestions} questions NYSED released, with links to NYSED's test PDFs.`,
    '',
    `Counts use the primary standard only. "Asked" counts scored questions from NYSED's full-test maps, and released questions only for ${facts.releasedOnlyYears.join(', ')}. Data last built ${longDate(facts.dataBuilt)}. Not affiliated with NYSED.`,
    '',
    `- [About the data](${absoluteUrl('/about/')}): sources, how counts and codes were obtained.`,
    `- [Former standards](${absoluteUrl('/former/')}): Common Core standards no longer in Grade 7.`,
    '',
    ...section('Grade 7 standards', 'grade7'),
    ...section('Grade 6 standards tested on Grade 7 tests', 'grade6'),
    ...section('Former standards', 'former'),
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
