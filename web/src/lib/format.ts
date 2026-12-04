import type { QuestionType, YearCount } from '@/data';

export const TYPE_LABEL: Record<QuestionType, string> = {
  multiple_choice: 'Multiple choice',
  constructed_response: 'Constructed response',
};

/** 0.89 -> "89%". Null stays null: the page shows a dash, never 0. */
export function percent(p: number | null): string | null {
  return p === null ? null : `${Math.round(p * 100)}%`;
}

export function plural(n: number, one: string, many = one + 's'): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** First and last year with at least one question asked. */
export function yearSpan(years: YearCount[]): [number, number] | null {
  const hit = years.filter((y) => (y.scored ?? y.released) > 0).map((y) => y.year);
  return hit.length ? [hit[0]!, hit[hit.length - 1]!] : null;
}

function spanText(span: [number, number]): string {
  return span[0] === span[1] ? `in ${span[0]}` : `from ${span[0]} to ${span[1]}`;
}

/**
 * The plain sentence that opens a standard's page, computed from the data, e.g.
 * "NY-7.RP.2b was tested 24 times on New York State Grade 7 math tests from 2013 to 2026."
 */
export function summarySentence(code: string, totalAsked: number, released: number, years: YearCount[]): string {
  const span = yearSpan(years);
  if (!span || totalAsked === 0) {
    return `${code} has not been tested on its own on New York State Grade 7 math tests from 2013 to 2026.`;
  }
  return (
    `${code} was tested ${plural(totalAsked, 'time')} on New York State Grade 7 math tests ${spanText(span)}` +
    `, and ${released} of those questions ${released === 1 ? 'was' : 'were'} released.`
  );
}

export function childrenSentence(code: string, childCodes: string[], totalAsked: number, released: number, years: YearCount[]): string {
  const span = yearSpan(years);
  const list = childCodes.length > 1 ? `${childCodes.slice(0, -1).join(', ')} and ${childCodes.at(-1)}` : childCodes[0];
  return (
    `Including its sub-standards ${list}, ${code} was tested ${plural(totalAsked, 'time')}` +
    (span ? ` ${spanText(span)}` : '') +
    `, with ${released} released.`
  );
}

/** "December 3, 2026" from "2026-12-03", without time-zone drift. */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!)).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/** Path of a standard's page. */
export function standardPath(code: string): string {
  return `/standard/${code}/`;
}

/** Anchor id of a former standard on /former. */
export function formerAnchor(code: string): string {
  return `standard-${code.replace(/\./g, '-')}`;
}
