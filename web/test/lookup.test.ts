// Lookup rules: primary and secondary matches, parent codes with sub-standards, repeats under
// both years, former standards, and the acceptance counts from the build brief.
import { describe, expect, it } from 'vitest';
import { buildDataset, questionRows, standardDetail, DataError, type RawData } from '@/data/lookup';
import { getFormerStandards, getStandardDetail, getStandardSummaries } from '@/data';
import type { RawItem } from '@/data/types';

const std = (code: string, parent: string | null = null) => ({
  code,
  grade: Number(code[3]),
  parent_code: parent,
  domain_code: 'RP',
  domain_name: 'Ratios and Proportional Relationships',
  cluster_heading: 'Analyze proportional relationships.',
  description: `Description of ${code}.`,
  short_description: `Summary of ${code}.`,
  source_pdf_url: 'https://example.org/standards.pdf',
  source_page: 90,
});
const cwEntry = (original: string, ngls: string | null, match: 'same' | 'direct' | 'former' | 'excluded' = 'same', short = original) => ({
  original_code: original,
  short_code: short,
  framework: match === 'same' ? 'NGLS' : 'CCSS',
  ngls_code: ngls,
  match_type: match,
  reason: null,
  note: match === 'former' ? 'Standard removed from Grade 7.' : null,
  decision_date: null,
  ccss_text: match === 'former' ? 'Old Common Core text.' : null,
  ccss_source_page: match === 'former' ? 9 : null,
  ccss_source_pdf_url: match === 'former' ? 'https://example.org/crosswalk.pdf' : null,
});
const item = (id: string, year: number, q: number | null, primary: string, ngls: string | null, extra: Partial<RawItem> = {}): RawItem => ({
  id,
  year,
  question_number: q,
  item_id: q === null ? `${id}-item` : null,
  question_type: 'multiple_choice',
  answer_key: 'A',
  points: 1,
  standard_original: primary,
  secondary_standards_original: [],
  cluster: null,
  subscore: null,
  p_value: 0.5,
  p_value_calculated: false,
  source_pdf_url: `https://example.org/${year}.pdf`,
  map_page: 1,
  repeat_of: null,
  standard_ngls: ngls,
  secondary_standards_ngls: [],
  former_standard: false,
  ...extra,
});

function fixture(): RawData {
  return {
    standards: {
      source_pdf_url: 'https://example.org/standards.pdf',
      standards: [std('NY-7.RP.2'), std('NY-7.RP.2a', 'NY-7.RP.2'), std('NY-7.RP.2b', 'NY-7.RP.2'), std('NY-7.RP.3')],
      former_standards: [
        { code: '7.SP.1', framework: 'CCSS', grade: 7, domain_code: 'SP', domain_name: 'Statistics and Probability', short_description: 'Old summary.' },
      ],
    },
    crosswalk: [
      cwEntry('NY-7.RP.2', 'NY-7.RP.2'),
      cwEntry('NY-7.RP.2a', 'NY-7.RP.2a'),
      cwEntry('NY-7.RP.2b', 'NY-7.RP.2b'),
      cwEntry('NY-7.RP.3', 'NY-7.RP.3'),
      cwEntry('7.RP.2b', 'NY-7.RP.2b', 'direct', '7.RP.2b'),
      cwEntry('7.SP.1', null, 'former', '7.SP.1'),
      cwEntry('3.OA.1', null, 'excluded'),
    ],
    items: [
      item('a', 2024, 3, 'NY-7.RP.2', 'NY-7.RP.2'),
      item('b', 2024, 7, 'NY-7.RP.3', 'NY-7.RP.3', { secondary_standards_original: ['NY-7.RP.2a'], secondary_standards_ngls: ['NY-7.RP.2a'] }),
      item('c', 2019, 1, '7.RP.2b', 'NY-7.RP.2b'),
      item('d', 2021, 1, '7.RP.2b', 'NY-7.RP.2b', { repeat_of: 'c' }),
      item('e', 2014, null, '7.SP.1', null, { former_standard: true }),
    ],
    operational: [
      { id: 'o1', year: 2019, standard_original: '7.RP.2b', standard_ngls: 'NY-7.RP.2b', map_matches_test: true, former_standard: false, source_pdf_url: '' },
      { id: 'o2', year: 2019, standard_original: '7.RP.2b', standard_ngls: 'NY-7.RP.2b', map_matches_test: true, former_standard: false, source_pdf_url: '' },
      { id: 'o3', year: 2014, standard_original: '7.SP.1', standard_ngls: null, map_matches_test: true, former_standard: true, source_pdf_url: '' },
      { id: 'o5', year: 2024, standard_original: 'NY-7.RP.2', standard_ngls: 'NY-7.RP.2', map_matches_test: true, former_standard: false, source_pdf_url: '' },
      { id: 'o4', year: 2021, standard_original: '3.OA.1', standard_ngls: null, map_matches_test: false, former_standard: false, source_pdf_url: '' },
    ],
  };
}

describe('lookup rules (fixture)', () => {
  const ds = buildDataset(fixture());

  it('finds a primary match', () => {
    const rows = questionRows(ds, ['NY-7.RP.3']);
    expect(rows.map((r) => [r.id, r.match])).toEqual([['b', 'primary']]);
  });

  it('finds a secondary match and marks it', () => {
    const rows = questionRows(ds, ['NY-7.RP.2a']);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: 'b', match: 'secondary', matchedCode: 'NY-7.RP.2a', primaryCode: 'NY-7.RP.3' });
  });

  it('includes sub-standards for a parent code only when asked', () => {
    const d = standardDetail(ds, 'NY-7.RP.2')!;
    expect(d.own.rows.map((r) => r.id)).toEqual(['a']);
    expect(d.children.map((c) => c.code)).toEqual(['NY-7.RP.2a', 'NY-7.RP.2b']);
    expect(d.withChildren!.rows.map((r) => r.id).sort()).toEqual(['a', 'b', 'c', 'd']);
    // Secondary matches are listed but not counted.
    expect(d.withChildren!.released).toBe(3);
  });

  it('shows a repeated question under both years, each naming the other', () => {
    const rows = questionRows(ds, ['NY-7.RP.2b']);
    expect(rows.map((r) => r.year)).toEqual([2021, 2019]);
    expect(rows[0]!.repeatNote).toBe('Also on the 2019 test as question 1.');
    expect(rows[1]!.repeatNote).toBe('Also on the 2021 test as question 1.');
  });

  it('counts scored questions where the map is usable and released ones otherwise', () => {
    const d = standardDetail(ds, 'NY-7.RP.2b')!;
    const y = Object.fromEntries(d.own.years.map((c) => [c.year, c]));
    expect(y[2019]).toMatchObject({ scored: 2, released: 1, releasedOnlyReason: null });
    expect(y[2021]!.scored).toBeNull();
    expect(y[2021]!.releasedOnlyReason).toMatch(/2019 test/);
    expect(d.own.totalAsked).toBe(3);
  });

  it('keeps former standards under their Common Core code, with the item ID as the question', () => {
    const d = standardDetail(ds, '7.SP.1')!;
    expect(d.standard).toMatchObject({ group: 'former', description: 'Old Common Core text.', removalNote: 'Standard removed from Grade 7.' });
    expect(d.own.rows[0]).toMatchObject({ id: 'e', questionLabel: 'e-item', questionIsItemId: true, matchedIsFormer: true });
    expect(d.own.totalAsked).toBe(1);
  });

  it('fails when a record references a standard missing from standards.json', () => {
    const raw = fixture();
    raw.items.push(item('x', 2024, 9, 'NY-7.RP.9', 'NY-7.RP.9'));
    raw.crosswalk.push(cwEntry('NY-7.RP.9', 'NY-7.RP.9'));
    expect(() => buildDataset(raw)).toThrow(DataError);
  });
});

describe('acceptance counts on the real data', () => {
  it.each([
    ['NY-7.G.1', 21],
    ['NY-7.RP.2', 1],
    ['NY-7.RP.2a', 15],
    ['NY-7.RP.2b', 24],
    ['NY-7.RP.2c', 14],
    ['NY-7.RP.2d', 11],
    ['NY-7.EE.4b', 27],
  ])('%s was asked %i times', async (code, n) => {
    const d = await getStandardDetail(code);
    expect(d!.own.totalAsked).toBe(n);
  });

  it('matches the counts report group totals (520/391, 43/32, 23/12)', async () => {
    const all = await getStandardSummaries();
    const sum = (g: string) => all.filter((s) => s.group === g).reduce((a, s) => [a[0]! + s.totalAsked, a[1]! + s.released], [0, 0]);
    expect(sum('grade7')).toEqual([520, 391]);
    expect(sum('grade6')).toEqual([43, 32]);
    expect(sum('former')).toEqual([23, 12]);
  });

  it('has the three former standards', async () => {
    expect((await getFormerStandards()).map((d) => d.standard.code)).toEqual(['7.SP.1', '7.SP.2', '6.SP.4']);
  });

  it('shows the 2021 repeats of 2019 questions under both years', async () => {
    const d = (await getStandardDetail('NY-7.RP.2b'))!;
    const all = d.own.rows.filter((r) => r.repeatNote);
    expect(all.length).toBeGreaterThan(0);
    for (const r of all) expect(r.repeatNote).toMatch(/Also on the (2019|2021) test/);
  });
});
