import styles from './Pagination.module.css';

/** One entry in the page list: a page number, or a gap shown as an ellipsis. */
export type PaginationItem = number | 'gap';

export interface PaginationProps {
  /** The current page, counted from 1. */
  page: number;
  /** How many pages there are in all. With 1 or fewer pages, nothing is rendered. */
  pageCount: number;
  /**
   * The address of a page, such as `(page) => \`?page=${page}\``. Every page is a
   * real link, so paging works in server HTML without JavaScript.
   */
  getHref: (page: number) => string;
  /**
   * The navigation landmark's accessible name, such as "Pages of released
   * questions". Name what is paged when a view has more than one nav.
   */
  label?: string;
}

/**
 * Work out which page numbers to show. Up to seven pages are all shown. Beyond
 * that: the first and last page, and the current page with one neighbour on each
 * side; anything else collapses into a gap.
 */
export function paginationItems(page: number, pageCount: number): PaginationItem[] {
  const current = Math.min(Math.max(page, 1), pageCount);
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const shown = new Set([1, pageCount, current - 1, current, current + 1]);
  const items: PaginationItem[] = [];
  let previous = 0;
  for (let p = 1; p <= pageCount; p += 1) {
    if (!shown.has(p)) continue;
    if (p - previous === 2) items.push(p - 1);
    else if (p - previous > 2) items.push('gap');
    items.push(p);
    previous = p;
  }
  return items;
}

/**
 * Pagination: links to the other pages of a long list.
 *
 * Use when: a list or table is split into pages and the user moves between them,
 * such as the released questions on a standard with many years of data.
 *
 * Don't use when: everything fits on one page (show it all); the user narrows the
 * list (use FilterChip); the user moves through steps of a task (not yet in this
 * system).
 *
 * Options: page, pageCount, getHref, label.
 *
 * Notes: a native <nav> with a list of <a> elements. Base UI has no pagination
 * part, and links already carry the right role and keyboard behaviour. The current
 * page has aria-current="page". Previous and Next are an <a> with no href and
 * aria-disabled on the first and last page, so they are not focusable.
 */
export function Pagination({ page, pageCount, getHref, label = 'Pagination' }: PaginationProps) {
  if (pageCount <= 1) return null;
  const current = Math.min(Math.max(page, 1), pageCount);
  const items = paginationItems(current, pageCount);

  return (
    <nav aria-label={label} className={styles.root}>
      <ul className={styles.list}>
        <li>
          {current > 1 ? (
            <a className={styles.item} href={getHref(current - 1)}>
              Previous
            </a>
          ) : (
            <a className={styles.unavailable} aria-disabled="true">
              Previous
            </a>
          )}
        </li>
        {items.map((item, index) =>
          item === 'gap' ? (
            <li key={`gap-${index}`} className={styles.gap} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <a
                className={item === current ? styles.current : styles.item}
                href={getHref(item)}
                aria-current={item === current ? 'page' : undefined}
                aria-label={`Page ${item}`}
              >
                {item}
              </a>
            </li>
          ),
        )}
        <li>
          {current < pageCount ? (
            <a className={styles.item} href={getHref(current + 1)}>
              Next
            </a>
          ) : (
            <a className={styles.unavailable} aria-disabled="true">
              Next
            </a>
          )}
        </li>
      </ul>
    </nav>
  );
}
