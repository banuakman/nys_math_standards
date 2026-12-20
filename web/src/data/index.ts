// The only way pages read data. Everything here is async and returns plain objects, so the
// JSON files can be replaced by a database later without touching a page.
//
// The JSON is imported at build time from /data; the site has no server code at run time.
import standardsJson from '../../../data/standards.json';
import crosswalkJson from '../../../data/crosswalk.json';
import itemsJson from '../../../data/items.json';
import operationalJson from '../../../data/operational_items.json';
import manifestJson from '../../../data/manifest.json';
import stampJson from '../../data-stamp.json';
import {
  RELEASED_ONLY_REASONS as RELEASED_ONLY_REASONS_INTERNAL,
  buildDataset,
  sheetItems,
  standardDetail,
  summarize,
  yearsWithoutPValues,
  type Dataset,
  type RawData,
} from './lookup';
import type { RawCrosswalkEntry, RawItem, RawOperationalItem, RawStandardsFile, SheetItem, Standard, StandardDetail, StandardSummary } from './types';

export type * from './types';
export { RELEASED_ONLY_REASONS } from './lookup';

let cached: Dataset | null = null;

function dataset(): Dataset {
  if (!cached) {
    const raw: RawData = {
      standards: standardsJson as unknown as RawStandardsFile,
      crosswalk: (crosswalkJson as unknown as { entries: RawCrosswalkEntry[] }).entries,
      items: itemsJson as unknown as RawItem[],
      operational: operationalJson as unknown as RawOperationalItem[],
    };
    cached = buildDataset(raw);
  }
  return cached;
}

/** Every standard with its counts, in source order (Grade 7, then Grade 6, then former). */
export async function getStandardSummaries(): Promise<StandardSummary[]> {
  const ds = dataset();
  return ds.standards.map((s) => summarize(ds, s));
}

/** Codes that get a page at /standard/[code]: current (Next Generation) standards. */
export async function getStandardPageCodes(): Promise<string[]> {
  return dataset().standards.filter((s) => s.group !== 'former').map((s) => s.code);
}

export async function getStandardDetail(code: string): Promise<StandardDetail | null> {
  return standardDetail(dataset(), code);
}

export async function getFormerStandards(): Promise<StandardDetail[]> {
  const ds = dataset();
  return ds.standards.filter((s) => s.group === 'former').map((s) => standardDetail(ds, s.code)!);
}

export async function getStandard(code: string): Promise<Standard | null> {
  return dataset().byCode.get(code) ?? null;
}

/** Every released question for the study sheet (private build only, decision 25). */
export async function getSheetItems(): Promise<SheetItem[]> {
  const scoring = new Map<number, string>();
  for (const f of (manifestJson as unknown as { files: Array<{ year: number | null; document_type: string; source_url: string }> }).files) {
    if (f.document_type === 'scoring_materials' && f.year !== null) scoring.set(f.year, f.source_url);
  }
  return sheetItems(dataset(), scoring);
}

export interface SourceInfo {
  /** NYSED's index page of released Grades 3-8 math questions. */
  releasedIndexUrl: string;
  standardsPdfUrl: string;
  /** NYSED crosswalk PDFs used for the Common Core to Next Generation mapping. */
  crosswalkPdfUrls: string[];
  /** Released-questions PDF per year. */
  releasedPdfs: Array<{ year: number; url: string }>;
  /** Full-test maps (item maps and technical reports) per year. */
  mapPdfs: Array<{ year: number; url: string }>;
}

export async function getSources(): Promise<SourceInfo> {
  const ds = dataset();
  const pdfs = new Map<number, string>();
  for (const it of ds.items) if (!pdfs.has(it.year)) pdfs.set(it.year, it.source_pdf_url);
  const crosswalks = new Set<string>();
  for (const s of ds.standards) if (s.group === 'former') crosswalks.add(s.sourcePdfUrl);
  for (const e of (crosswalkJson as unknown as { entries: RawCrosswalkEntry[] }).entries) {
    if (e.ccss_source_pdf_url) crosswalks.add(e.ccss_source_pdf_url);
  }
  return {
    releasedIndexUrl: (manifestJson as { index_url: string }).index_url,
    standardsPdfUrl: (standardsJson as unknown as RawStandardsFile).source_pdf_url,
    crosswalkPdfUrls: [...crosswalks].sort(),
    releasedPdfs: [...pdfs].sort((a, b) => a[0] - b[0]).map(([year, url]) => ({ year, url })),
    mapPdfs: [...new Map((operationalJson as unknown as RawOperationalItem[]).map((o) => [o.year, o.source_pdf_url]))]
      .sort((a, b) => a[0] - b[0])
      .map(([year, url]) => ({ year, url })),
  };
}

export interface DatasetFacts {
  years: number[];
  usableYears: number[];
  releasedOnlyYears: number[];
  yearsWithoutPValues: number[];
  releasedQuestions: number;
  /** The date /data was last rebuilt (web/data-stamp.json). */
  dataBuilt: string;
}

export async function getDatasetFacts(): Promise<DatasetFacts> {
  const ds = dataset();
  return {
    years: ds.years,
    usableYears: ds.years.filter((y) => ds.usableYears.has(y)),
    releasedOnlyYears: ds.years.filter((y) => !ds.usableYears.has(y)),
    yearsWithoutPValues: yearsWithoutPValues(ds),
    releasedQuestions: ds.items.length,
    dataBuilt: (stampJson as { data_built: string }).data_built,
  };
}

export interface YearTotal {
  year: number;
  /** Rows in the full-test map; null when the map is missing or does not match the test. */
  scored: number | null;
  released: number;
  releasedOnlyReason: string | null;
}

export interface MappingFacts {
  /** Common Core codes with no clean one-to-one equivalent, decided by a teacher as reviewer. */
  reviewedStandards: number;
  reviewDates: string[];
  /** Last year printed with Common Core codes, first with Next Generation codes. */
  lastCommonCoreYear: number;
  firstNextGenerationYear: number;
}

export async function getYearTotals(): Promise<YearTotal[]> {
  const ds = dataset();
  const ops = operationalJson as unknown as RawOperationalItem[];
  return ds.years.map((year) => {
    const usable = ds.usableYears.has(year);
    return {
      year,
      scored: usable ? ops.filter((o) => o.year === year).length : null,
      released: ds.items.filter((i) => i.year === year).length,
      releasedOnlyReason: usable ? null : (RELEASED_ONLY_REASONS_INTERNAL[year] ?? null),
    };
  });
}

export async function getMappingFacts(): Promise<MappingFacts> {
  const entries = (crosswalkJson as unknown as { entries: RawCrosswalkEntry[] }).entries;
  const decided = entries.filter((e) => e.match_type === 'teacher_decision' || e.match_type === 'former');
  const items = itemsJson as unknown as RawItem[];
  const ccssYears = items.filter((i) => !i.standard_original.startsWith('NGLS')).map((i) => i.year);
  const ngYears = items.filter((i) => i.standard_original.startsWith('NGLS')).map((i) => i.year);
  return {
    reviewedStandards: new Set(decided.map((e) => e.short_code)).size,
    reviewDates: [...new Set(decided.map((e) => e.decision_date).filter((d): d is string => Boolean(d)))].sort(),
    lastCommonCoreYear: Math.max(...ccssYears),
    firstNextGenerationYear: Math.min(...ngYears),
  };
}
