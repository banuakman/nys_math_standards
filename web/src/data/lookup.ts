// Pure lookup logic over the raw /data shapes. No file access here, so it can be unit-tested
// with small fixtures and later fed from a database instead of JSON.
//
// Counting rule (reports/02b-operational-counts.md): primary standard only. A year whose
// operational map is usable counts its scored questions; a year without one (no map, or a map
// that does not match the test) counts its released questions. Secondary matches are listed
// on a standard's page (decision 3) but not counted.
import type {
  QuestionRow,
  RawCrosswalkEntry,
  RawItem,
  RawOperationalItem,
  RawStandardsFile,
  SheetItem,
  Standard,
  StandardDetail,
  StandardSummary,
  YearCount,
} from './types';

export interface RawData {
  standards: RawStandardsFile;
  crosswalk: RawCrosswalkEntry[];
  items: RawItem[];
  operational: RawOperationalItem[];
}

/** Why a year can only show released counts. Each such year in the data needs a line here. */
export const RELEASED_ONLY_REASONS: Record<number, string> = {
  2021: 'The published full-test map lists the 2019 test, not the shortened 2021 test, so only released questions are counted.',
  2023: "NYSED's published full-test map does not match the 2023 test, so only released questions are counted.",
  2026: 'No full-test map has been published for 2026 yet, so only released questions are counted.',
};

export class DataError extends Error {}

export interface Dataset {
  standards: Standard[];
  byCode: Map<string, Standard>;
  years: number[];
  /** Years whose full-test map is usable for scored counts. */
  usableYears: Set<number>;
  items: RawItem[];
  itemsById: Map<string, RawItem>;
  /** Primary standard key per item id, and secondary keys. */
  primaryKey: Map<string, string>;
  secondaryKeys: Map<string, string[]>;
  /** year -> key -> count */
  scored: Map<number, Map<string, number>>;
  released: Map<number, Map<string, number>>;
  /** Questions asked again in a later year: earlier id -> later ids. */
  repeatedIn: Map<string, string[]>;
}

function bump(m: Map<number, Map<string, number>>, year: number, key: string) {
  let y = m.get(year);
  if (!y) m.set(year, (y = new Map()));
  y.set(key, (y.get(key) ?? 0) + 1);
}

export function buildDataset(raw: RawData): Dataset {
  const cw = new Map(raw.crosswalk.map((e) => [e.original_code, e]));
  const standards: Standard[] = [];

  for (const s of raw.standards.standards) {
    standards.push({
      code: s.code,
      group: s.grade === 7 ? 'grade7' : 'grade6',
      grade: s.grade,
      parentCode: s.parent_code,
      domainCode: s.domain_code,
      domainName: s.domain_name,
      clusterHeading: s.cluster_heading,
      description: s.description,
      shortDescription: s.short_description,
      sourcePdfUrl: s.source_pdf_url,
      sourcePage: s.source_page,
      removalNote: null,
    });
  }
  for (const f of raw.standards.former_standards) {
    const entry = raw.crosswalk.find((e) => e.match_type === 'former' && e.short_code === f.code && e.ccss_text);
    if (!entry || !entry.ccss_text || !entry.ccss_source_pdf_url) {
      throw new DataError(`Former standard ${f.code} has no Common Core text in crosswalk.json`);
    }
    standards.push({
      code: f.code,
      group: 'former',
      grade: f.grade,
      parentCode: null,
      domainCode: f.domain_code,
      domainName: f.domain_name,
      clusterHeading: null,
      description: entry.ccss_text,
      shortDescription: f.short_description,
      sourcePdfUrl: entry.ccss_source_pdf_url,
      sourcePage: entry.ccss_source_page,
      removalNote: entry.note,
    });
  }
  const byCode = new Map(standards.map((s) => [s.code, s]));

  /** The site's key for a printed code: its Next Generation code, or the former short code. */
  const keyFor = (printed: string, ngls: string | null, where: string): string | null => {
    const e = cw.get(printed);
    if (!e) throw new DataError(`${where}: code ${printed} has no crosswalk entry`);
    if (e.match_type === 'excluded') return null;
    const key = e.match_type === 'former' ? e.short_code : ngls;
    if (!key || !byCode.has(key)) {
      throw new DataError(`${where}: standard ${key ?? printed} is not in standards.json`);
    }
    return key;
  };

  const primaryKey = new Map<string, string>();
  const secondaryKeys = new Map<string, string[]>();
  const released = new Map<number, Map<string, number>>();
  for (const it of raw.items) {
    const key = keyFor(it.standard_original, it.standard_ngls, it.id);
    if (!key) throw new DataError(`${it.id}: a released question has an excluded standard`);
    primaryKey.set(it.id, key);
    bump(released, it.year, key);
    const secs = it.secondary_standards_original.map((c, i) => keyFor(c, it.secondary_standards_ngls[i] ?? null, it.id));
    secondaryKeys.set(it.id, secs.filter((k): k is string => k !== null && k !== key));
  }

  const opYears = new Map<number, boolean>();
  const scored = new Map<number, Map<string, number>>();
  for (const op of raw.operational) {
    opYears.set(op.year, (opYears.get(op.year) ?? true) && op.map_matches_test);
    const key = keyFor(op.standard_original, op.standard_ngls, op.id);
    if (key) bump(scored, op.year, key);
  }
  const usableYears = new Set([...opYears].filter(([, ok]) => ok).map(([y]) => y));
  const years = [...new Set([...raw.items.map((i) => i.year), ...opYears.keys()])].sort((a, b) => a - b);
  for (const y of years) {
    if (!usableYears.has(y) && !RELEASED_ONLY_REASONS[y]) {
      throw new DataError(`${y} has no usable full-test map: add a line to RELEASED_ONLY_REASONS`);
    }
  }

  const itemsById = new Map(raw.items.map((i) => [i.id, i]));
  const repeatedIn = new Map<string, string[]>();
  for (const it of raw.items) {
    if (!it.repeat_of) continue;
    if (!itemsById.has(it.repeat_of)) throw new DataError(`${it.id}: repeat_of ${it.repeat_of} is not a record`);
    repeatedIn.set(it.repeat_of, [...(repeatedIn.get(it.repeat_of) ?? []), it.id]);
  }

  return { standards, byCode, years, usableYears, items: raw.items, itemsById, primaryKey, secondaryKeys, scored, released, repeatedIn };
}

// ---------------------------------------------------------------- counts

export function yearCounts(ds: Dataset, codes: string[]): YearCount[] {
  const sum = (m: Map<number, Map<string, number>>, y: number) =>
    codes.reduce((n, c) => n + (m.get(y)?.get(c) ?? 0), 0);
  return ds.years.map((year) => {
    const usable = ds.usableYears.has(year);
    return {
      year,
      scored: usable ? sum(ds.scored, year) : null,
      released: sum(ds.released, year),
      releasedOnlyReason: usable ? null : (RELEASED_ONLY_REASONS[year] ?? null),
    };
  });
}

/** Questions asked across all tests: scored where the map is usable, else released. */
export function totalAsked(years: YearCount[]): number {
  return years.reduce((n, y) => n + (y.scored ?? y.released), 0);
}

export function totalReleased(years: YearCount[]): number {
  return years.reduce((n, y) => n + y.released, 0);
}

export function summarize(ds: Dataset, s: Standard): StandardSummary {
  const years = yearCounts(ds, [s.code]);
  return { ...s, totalAsked: totalAsked(years), released: totalReleased(years) };
}

export function childrenOf(ds: Dataset, code: string): Standard[] {
  return ds.standards.filter((s) => s.parentCode === code);
}

// ---------------------------------------------------------------- rows

function questionLabel(it: RawItem): { label: string; isItemId: boolean; sort: number } {
  if (it.question_number !== null) return { label: String(it.question_number), isItemId: false, sort: it.question_number };
  return { label: it.item_id ?? it.id, isItemId: true, sort: 1000 };
}

function describe(it: RawItem): string {
  const q = questionLabel(it);
  return q.isItemId ? `item ${q.label}` : `question ${q.label}`;
}

function repeatNote(ds: Dataset, it: RawItem): string | null {
  const notes: string[] = [];
  if (it.repeat_of) {
    const earlier = ds.itemsById.get(it.repeat_of);
    if (earlier) notes.push(`Also on the ${earlier.year} test as ${describe(earlier)}.`);
  }
  for (const laterId of ds.repeatedIn.get(it.id) ?? []) {
    const later = ds.itemsById.get(laterId);
    if (later) notes.push(`Also on the ${later.year} test as ${describe(later)}.`);
  }
  return notes.length ? notes.join(' ') : null;
}

/** Released questions on any of the codes: primary matches first, then secondary (decision 3). */
export function questionRows(ds: Dataset, codes: string[]): QuestionRow[] {
  const want = new Set(codes);
  const rows: QuestionRow[] = [];
  for (const it of ds.items) {
    const primary = ds.primaryKey.get(it.id)!;
    const secondaries = ds.secondaryKeys.get(it.id) ?? [];
    let match: QuestionRow['match'] | null = null;
    let matchedCode = primary;
    if (want.has(primary)) match = 'primary';
    else {
      const hit = secondaries.find((k) => want.has(k));
      if (hit) {
        match = 'secondary';
        matchedCode = hit;
      }
    }
    if (!match) continue;
    const q = questionLabel(it);
    rows.push({
      id: it.id,
      year: it.year,
      questionLabel: q.label,
      questionIsItemId: q.isItemId,
      questionSort: q.sort,
      match,
      matchedCode,
      matchedIsFormer: ds.byCode.get(matchedCode)?.group === 'former',
      questionType: it.question_type,
      points: it.points,
      cluster: it.cluster,
      subscore: it.subscore,
      secondaryCodes: secondaries,
      primaryCode: primary,
      pValue: it.p_value,
      pValueCalculated: it.p_value_calculated,
      originalCode: it.standard_original,
      pdfUrl: it.source_pdf_url,
      repeatNote: repeatNote(ds, it),
    });
  }
  // Default order: year newest first, then question.
  return rows.sort((a, b) => b.year - a.year || a.questionSort - b.questionSort || a.questionLabel.localeCompare(b.questionLabel));
}

/** Every released question, newest year first, for the study sheet. */
export function sheetItems(ds: Dataset, scoringPdfs: Map<number, string>): SheetItem[] {
  return ds.items
    .map((it) => {
      const q = questionLabel(it);
      return {
        item: {
          id: it.id,
          year: it.year,
          questionLabel: q.label,
          questionIsItemId: q.isItemId,
          questionType: it.question_type,
          points: it.points,
          answerKey: it.question_type === 'multiple_choice' ? it.answer_key : null,
          standardCode: ds.primaryKey.get(it.id)!,
          pdfUrl: it.source_pdf_url,
          scoringPdfUrl: scoringPdfs.get(it.year) ?? null,
        },
        sort: q.sort,
      };
    })
    .sort((a, b) => b.item.year - a.item.year || a.sort - b.sort || a.item.questionLabel.localeCompare(b.item.questionLabel))
    .map((x) => x.item);
}

export function standardDetail(ds: Dataset, code: string): StandardDetail | null {
  const standard = ds.byCode.get(code);
  if (!standard) return null;
  const children = childrenOf(ds, code);
  const pack = (codes: string[]) => {
    const years = yearCounts(ds, codes);
    return { totalAsked: totalAsked(years), released: totalReleased(years), years, rows: questionRows(ds, codes) };
  };
  return {
    standard,
    children,
    own: pack([code]),
    withChildren: children.length ? pack([code, ...children.map((c) => c.code)]) : null,
  };
}

/** Years with released questions but no percent correct (p-value) on any of them. */
export function yearsWithoutPValues(ds: Dataset): number[] {
  return ds.years.filter((y) => {
    const recs = ds.items.filter((i) => i.year === y);
    return recs.length > 0 && recs.every((i) => i.p_value === null);
  });
}
