// Question images (decisions 21-25). Pure helpers, shared by the build script, the pages and tests.

/** The environment variable that turns on the private build: a path to a checkout of the content repository. */
export const CONTENT_ENV = 'QB_QUESTION_CONTENT';

/** Where the private build serves the images: web/public/questions/ -> /questions/. */
export const QUESTIONS_URL = '/questions/';

/** One record of questions.json in the content repository (decision 23); only the fields the site reads. */
export interface ContentRecord {
  id: string;
  image: { path: string; dpi: number; width: number; height: number };
}

export interface QuestionImage {
  src: string;
  /** CSS pixels: the crop at 96/dpi, so it prints at the size it has in the PDF. */
  width: number;
  height: number;
}

export function imageFor(r: ContentRecord): QuestionImage {
  const k = 96 / r.image.dpi;
  return { src: QUESTIONS_URL + r.image.path, width: Math.round(r.image.width * k), height: Math.round(r.image.height * k) };
}

/** Alt text until real alt text is captured (alt_text is null; decision 22, gaps.md). */
export function altFor(year: number, label: string, isItemId: boolean): string {
  return `Grade 7, ${year}, ${isItemId ? 'item' : 'question'} ${label}`;
}

/** "2019 question 14" or "2014 item 124070017_3". */
export function questionName(year: number, label: string, isItemId: boolean): string {
  return `${year} ${isItemId ? 'item' : 'question'} ${label}`;
}

/** Problems with a content checkout's records: missing fields, ids not in items.json, duplicates. */
export function checkRecords(records: ContentRecord[], itemIds: Set<string>): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const r of records) {
    if (seen.has(r.id)) problems.push(`${r.id}: listed twice`);
    seen.add(r.id);
    if (!itemIds.has(r.id)) problems.push(`${r.id}: not in data/items.json`);
    const im = r.image;
    if (!im || !/^grade-\d+\/\d{4}\/[\w.-]+\.png$/.test(im.path) || !(im.dpi > 0) || !(im.width > 0) || !(im.height > 0)) {
      problems.push(`${r.id}: image path, dpi or size missing or malformed`);
    }
  }
  for (const id of itemIds) if (!seen.has(id)) problems.push(`${id}: no image record`);
  return problems;
}
