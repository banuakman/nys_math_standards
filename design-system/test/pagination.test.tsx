// Pagination: which pages show, and the HTML a browser gets before any JavaScript runs.
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { Pagination, paginationItems } from '../src/components/Pagination/Pagination';

describe('paginationItems', () => {
  it('shows every page when there are few', () => {
    expect(paginationItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
  });
  it('collapses the middle of a long list into gaps', () => {
    expect(paginationItems(10, 20)).toEqual([1, 'gap', 9, 10, 11, 'gap', 20]);
  });
  it('shows a single hidden page as a number, not a gap', () => {
    expect(paginationItems(4, 20)).toEqual([1, 2, 3, 4, 5, 'gap', 20]);
  });
  it('clamps a page outside the range', () => {
    expect(paginationItems(99, 3)).toEqual([1, 2, 3]);
  });
});

describe('Pagination without JavaScript', () => {
  const href = (p: number) => `?page=${p}`;

  it('renders a named nav of real links with the current page marked', () => {
    const html = renderToString(<Pagination page={2} pageCount={3} getHref={href} />);
    expect(html).toContain('<nav aria-label="Pagination"');
    expect(html).toContain('href="?page=1"');
    expect(html).toContain('href="?page=3"');
    expect(html).toMatch(/aria-current="page"[^>]*>2</);
  });

  it('does not link Previous on the first page or Next on the last', () => {
    const first = renderToString(<Pagination page={1} pageCount={3} getHref={href} />);
    expect(first).toMatch(/<a[^>]*aria-disabled="true"[^>]*>Previous</);
    expect(first).not.toMatch(/<a[^>]*href[^>]*>Previous</);
    expect(first).toMatch(/<a[^>]*href="\?page=2"[^>]*>Next</);
    const last = renderToString(<Pagination page={3} pageCount={3} getHref={href} />);
    expect(last).not.toMatch(/<a[^>]*href[^>]*>Next</);
  });

  it('renders nothing for a single page', () => {
    expect(renderToString(<Pagination page={1} pageCount={1} getHref={href} />)).toBe('');
  });
});
