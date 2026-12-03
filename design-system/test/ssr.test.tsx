// Server-render tests: the HTML a browser gets before any JavaScript runs.
import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { DataTable } from '../src/components/DataTable/DataTable';
import { SearchField } from '../src/components/SearchField/SearchField';

type Row = { id: string; year: number; question: string; standard: string };
const rows: Row[] = [
  { id: 'grade-7-2024-q42', year: 2024, question: '42', standard: 'NY-7.EE.4a' },
  { id: 'grade-7-2019-q3', year: 2019, question: '3', standard: '7.EE.4a' },
];

describe('DataTable without JavaScript', () => {
  const html = renderToString(
    <DataTable
      caption="Released questions"
      data={rows}
      getRowId={(r) => r.id}
      initialSort={{ columnId: 'year', direction: 'ascending' }}
      columns={[
        { id: 'year', header: 'Year', cell: (r) => r.year, sortValue: (r) => r.year, numeric: true },
        { id: 'question', header: 'Question', cell: (r) => r.question },
        { id: 'standard', header: 'Standard', cell: (r) => r.standard },
      ]}
    />,
  );

  it('renders a real table with caption, column headers and every row', () => {
    expect(html).toMatch(/<table[^>]*>/);
    expect(html).toContain('<caption');
    expect(html).toContain('Released questions');
    expect(html.match(/<th[^>]*scope="col"/g)).toHaveLength(3);
    expect(html.match(/<tbody>.*<\/tbody>/s)?.[0].match(/<tr/g)).toHaveLength(2);
  });

  it('applies the initial sort in server HTML and marks it with aria-sort', () => {
    expect(html.indexOf('2019')).toBeLessThan(html.indexOf('2024'));
    expect(html).toContain('aria-sort="ascending"');
  });

  it('renders the empty message in a table cell', () => {
    const empty = renderToString(
      <DataTable caption="None" data={[] as Row[]} getRowId={(r) => r.id} columns={[{ id: 'a', header: 'A', cell: () => '' }]} />,
    );
    expect(empty).toContain('No rows to show.');
    expect(empty).toMatch(/<td[^>]*colspan="1"/i);
  });
});

describe('SearchField without JavaScript', () => {
  it('renders a labelled search input with a name, so a GET form works', () => {
    const html = renderToString(<SearchField label="Search standards" />);
    expect(html).toMatch(/<label[^>]*for="([^"]+)"/);
    const forId = html.match(/<label[^>]*for="([^"]+)"/)?.[1];
    expect(html).toMatch(new RegExp(`<input[^>]*id="${forId}"`));
    expect(html).toMatch(/<input[^>]*type="search"/);
    expect(html).toMatch(/<input[^>]*name="q"/);
  });
});
