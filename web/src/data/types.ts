// Shapes of the JSON in /data (as written by the Python pipeline) and of what the data module
// returns to pages. Pages only see the second group, so a database can replace the JSON later
// without touching them.

// ---------------------------------------------------------------- raw /data shapes

export interface RawStandard {
  code: string;
  grade: number;
  parent_code: string | null;
  domain_code: string;
  domain_name: string;
  cluster_heading: string;
  description: string;
  short_description: string;
  source_pdf_url: string;
  source_page: number;
}

export interface RawFormerStandard {
  code: string;
  framework: string;
  grade: number;
  domain_code: string;
  domain_name: string;
  short_description: string;
}

export interface RawStandardsFile {
  source_pdf_url: string;
  standards: RawStandard[];
  former_standards: RawFormerStandard[];
}

export interface RawCrosswalkEntry {
  original_code: string;
  short_code: string;
  framework: string;
  ngls_code: string | null;
  match_type: 'same' | 'direct' | 'teacher_decision' | 'former' | 'excluded' | 'review';
  reason: string | null;
  note: string | null;
  decision_date: string | null;
  ccss_text: string | null;
  ccss_source_page: number | null;
  ccss_source_pdf_url: string | null;
}

export interface RawItem {
  id: string;
  year: number;
  question_number: number | null;
  item_id: string | null;
  question_type: 'multiple_choice' | 'constructed_response';
  answer_key: string | null;
  points: number | null;
  standard_original: string;
  secondary_standards_original: string[];
  cluster: string | null;
  subscore: string | null;
  p_value: number | null;
  p_value_calculated: boolean;
  source_pdf_url: string;
  map_page: number | null;
  repeat_of: string | null;
  standard_ngls: string | null;
  secondary_standards_ngls: Array<string | null>;
  former_standard: boolean;
}

export interface RawOperationalItem {
  id: string;
  year: number;
  standard_original: string;
  standard_ngls: string | null;
  map_matches_test: boolean;
  former_standard: boolean;
  source_pdf_url: string;
}

export interface RawManifestFile {
  year?: number | null;
  url?: string | null;
}

// ---------------------------------------------------------------- what pages get

/** grade7: Grade 7 standards; grade6: Grade 6 standards tested on Grade 7 tests; former: no longer in Grade 7. */
export type StandardGroup = 'grade7' | 'grade6' | 'former';

export interface Standard {
  /** "NY-7.RP.2b" for current standards, the Common Core short code ("7.SP.1") for former ones. */
  code: string;
  group: StandardGroup;
  grade: number;
  parentCode: string | null;
  domainCode: string;
  domainName: string;
  /** Null for former standards (Common Core clusters are not in the data). */
  clusterHeading: string | null;
  /** The full text: Next Generation as printed, or the Common Core text for a former standard. */
  description: string;
  /** One sentence written for this project, not NYSED's wording. */
  shortDescription: string;
  sourcePdfUrl: string;
  sourcePage: number | null;
  /** Former standards only: why it is no longer in Grade 7 (from the crosswalk). */
  removalNote: string | null;
}

export interface StandardSummary extends Standard {
  /** Questions asked on the whole test (scored where the map is usable, else released), primary only. */
  totalAsked: number;
  /** Released questions, primary only. */
  released: number;
}

export interface YearCount {
  year: number;
  /** Scored questions on the full test; null when the year has no usable map. */
  scored: number | null;
  released: number;
  /** Set when only released questions can be counted for this year. */
  releasedOnlyReason: string | null;
}

export type MatchKind = 'primary' | 'secondary';
export type QuestionType = 'multiple_choice' | 'constructed_response';

export interface QuestionRow {
  /** Unique on a page: record id. */
  id: string;
  year: number;
  /** Question number, or the item ID for 2013-2015 (decision 6). */
  questionLabel: string;
  questionIsItemId: boolean;
  /** Sorts question numbers numerically and item IDs after them. */
  questionSort: number;
  match: MatchKind;
  /** The standard this row matched on (the page's code or one of its sub-standards). */
  matchedCode: string;
  matchedIsFormer: boolean;
  questionType: QuestionType;
  points: number | null;
  cluster: string | null;
  subscore: string | null;
  /** The record's other standards, as shown on the site. */
  secondaryCodes: string[];
  /** The record's primary standard as shown on the site (for secondary rows). */
  primaryCode: string;
  pValue: number | null;
  pValueCalculated: boolean;
  /** The code exactly as printed in the source PDF. */
  originalCode: string;
  pdfUrl: string;
  /** "Also on the 2019 test as question 1." for a question asked in two years (decision 7). */
  repeatNote: string | null;
}

/** One released question as the study sheet needs it (private build, decision 25). */
export interface SheetItem {
  id: string;
  year: number;
  /** Question number, or the item ID for 2013-2015 (decision 6). */
  questionLabel: string;
  questionIsItemId: boolean;
  questionType: QuestionType;
  points: number | null;
  /** Multiple-choice key as printed in NYSED's map; null for constructed response or where none is printed. */
  answerKey: string | null;
  /** The primary standard as shown on the site. */
  standardCode: string;
  pdfUrl: string;
  /** That year's NYSED scoring materials (rubrics), where the manifest has them. */
  scoringPdfUrl: string | null;
}

export interface StandardDetail {
  standard: Standard;
  /** Sub-standards (lettered codes) of a parent; empty otherwise. */
  children: Standard[];
  own: { totalAsked: number; released: number; years: YearCount[]; rows: QuestionRow[] };
  /** Including sub-standards; null when the standard has none. */
  withChildren: { totalAsked: number; released: number; years: YearCount[]; rows: QuestionRow[] } | null;
}
