// Paged results (design-system/docs/patterns.md "Paged results"): every row up to
// PAGE_THRESHOLD, beyond that pages of PAGE_SIZE. The page number is the URL parameter
// `page`, counted from 1; page 1 has no parameter.

export const PAGE_THRESHOLD = 50;
export const PAGE_SIZE = 25;
export const PAGE_PARAM = 'page';

/** How many pages `total` rows take: 1 up to the threshold. */
export function pageCountFor(total: number): number {
  return total > PAGE_THRESHOLD ? Math.ceil(total / PAGE_SIZE) : 1;
}

/** A page number from the URL: a value that is not a whole number, or is out of range, gives the nearest valid page. */
export function parsePage(value: string | null, pageCount: number): number {
  const n = Number(value);
  if (value === null || value.trim() === '' || !Number.isFinite(n)) return 1;
  return Math.min(Math.max(Math.round(n), 1), Math.max(pageCount, 1));
}

/** The first and last row shown (counted from 1) on `page`, for the "Showing" line. */
export function pageRange(total: number, page: number): { first: number; last: number } {
  if (pageCountFor(total) === 1) return { first: total === 0 ? 0 : 1, last: total };
  const first = (page - 1) * PAGE_SIZE + 1;
  return { first, last: Math.min(page * PAGE_SIZE, total) };
}

/** The rows of `page` (all rows when there is one page). */
export function pageRows<T>(rows: T[], page: number): T[] {
  if (pageCountFor(rows.length) === 1) return rows;
  return rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
}

/** `search` (such as location.search) with `page` set; page 1 removes the parameter. */
export function pageSearch(search: string, page: number): string {
  const params = new URLSearchParams(search);
  if (page <= 1) params.delete(PAGE_PARAM);
  else params.set(PAGE_PARAM, String(page));
  const s = params.toString();
  return s ? `?${s}` : '';
}
