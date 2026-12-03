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
  buildDataset,
  standardDetail,
  summarize,
  yearsWithoutPValues,
  type Dataset,
  type RawData,
} from './lookup';
import type { RawCrosswalkEntry, RawItem, RawOperationalItem, RawStandardsFile, Standard, StandardDetail, StandardSummary } from './types';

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

export interface SourceInfo {
  /** NYSED's index page of released Grades 3-8 math questions. */
  releasedIndexUrl: string;
  standardsPdfUrl: string;
  /** NYSED crosswalk PDFs used for the Common Core to Next Generation mapping. */
  crosswalkPdfUrls: string[];
  /** Released-questions PDF per year. */
  releasedPdfs: Array<{ year: number; url: string }>;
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
