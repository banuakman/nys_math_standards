// Paged results: all rows up to 50, then pages of 25 (patterns.md "Paged results").
import { describe, expect, it } from 'vitest';
import { pageCountFor, pageRange, pageRows, pageSearch, parsePage } from '@/lib/paging';

const rows = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe('paging', () => {
  it('shows every row up to 50, then pages of 25', () => {
    expect(pageCountFor(0)).toBe(1);
    expect(pageCountFor(50)).toBe(1);
    expect(pageCountFor(51)).toBe(3);
    expect(pageCountFor(75)).toBe(3);
    expect(pageCountFor(76)).toBe(4);
    expect(pageRows(rows(50), 2)).toHaveLength(50);
    expect(pageRows(rows(52), 1)).toEqual(rows(25));
    expect(pageRows(rows(52), 3)).toEqual([51, 52]);
  });

  it('gives the "Showing" range', () => {
    expect(pageRange(0, 1)).toEqual({ first: 0, last: 0 });
    expect(pageRange(46, 1)).toEqual({ first: 1, last: 46 });
    expect(pageRange(52, 2)).toEqual({ first: 26, last: 50 });
    expect(pageRange(52, 3)).toEqual({ first: 51, last: 52 });
  });

  it('reads the page from the URL, falling back to the nearest valid page', () => {
    expect(parsePage(null, 3)).toBe(1);
    expect(parsePage('', 3)).toBe(1);
    expect(parsePage('abc', 3)).toBe(1);
    expect(parsePage('2', 3)).toBe(2);
    expect(parsePage('0', 3)).toBe(1);
    expect(parsePage('-4', 3)).toBe(1);
    expect(parsePage('99', 3)).toBe(3);
    expect(parsePage('2.4', 3)).toBe(2);
    expect(parsePage('2', 1)).toBe(1);
  });

  it('writes the page into the URL, keeping other parameters', () => {
    expect(pageSearch('', 2)).toBe('?page=2');
    expect(pageSearch('?page=3', 1)).toBe('');
    expect(pageSearch('?x=1&page=3', 2)).toBe('?x=1&page=2');
  });
});
