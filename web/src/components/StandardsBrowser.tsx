'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Cluster,
  DataTable,
  EmptyState,
  Heading,
  Link,
  SearchField,
  Stack,
  StandardCode,
  type DataTableColumn,
} from '@qb/design-system';

export interface BrowserRow {
  code: string;
  href: string;
  former: boolean;
  shortDescription: string;
  totalAsked: number;
  released: number;
}

export interface BrowserSection {
  /** Domain heading inside a group, or null when the group is one table. */
  heading: string | null;
  caption: string;
  rows: BrowserRow[];
}

export interface BrowserGroup {
  id: string;
  heading: string;
  intro: string;
  sections: BrowserSection[];
}

const columns: Array<DataTableColumn<BrowserRow>> = [
  {
    id: 'code',
    header: 'Standard',
    cell: (r) => (
      <Link href={r.href}>
        <StandardCode code={r.code} former={r.former} />
      </Link>
    ),
    sortValue: (r) => r.code,
  },
  { id: 'summary', header: 'What it covers', cell: (r) => r.shortDescription },
  { id: 'asked', header: 'Questions asked', cell: (r) => r.totalAsked, sortValue: (r) => r.totalAsked, numeric: true },
  { id: 'released', header: 'Released', cell: (r) => r.released, sortValue: (r) => r.released, numeric: true },
];

function normalize(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

/** A row matches when every word of the query is in its code (with or without "NY-") or summary. */
export function matchesQuery(row: BrowserRow, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  const code = row.code.toLowerCase();
  const hay = `${code} ${code.replace(/^ny-/, '')} ${normalize(row.shortDescription)}`;
  return q.split(' ').every((word) => hay.includes(word.replace(/^ny-/, '')));
}

export function StandardsBrowser({ groups }: { groups: BrowserGroup[] }) {
  const [query, setQuery] = useState('');

  // The search form is a plain GET form, so ?q= works as a link; read it once JavaScript runs.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    // The URL is only known in the browser; reading it once after hydration keeps the server HTML stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q) setQuery(q);
  }, []);

  const filtered = useMemo(
    () =>
      groups.map((g) => ({
        ...g,
        sections: g.sections.map((s) => ({ ...s, rows: s.rows.filter((r) => matchesQuery(r, query)) })).filter((s) => s.rows.length > 0),
      })),
    [groups, query],
  );
  const shown = filtered.reduce((n, g) => n + g.sections.reduce((m, s) => m + s.rows.length, 0), 0);

  return (
    <Stack gap="2xl">
      <form method="get" action="/" role="search">
        <Cluster gap="sm" align="end">
          <SearchField
            label="Search standards"
            placeholder="7.EE.4 or proportional"
            value={query}
            onValueChange={setQuery}
          />
          <Button type="submit">Search</Button>
        </Cluster>
      </form>
      {query && shown === 0 ? (
        <EmptyState
          title="No standards match your search"
          description={`Nothing matches "${query}". Try a code such as 7.RP.2 or a single word.`}
          action={<Button onClick={() => setQuery('')}>Clear search</Button>}
          headingLevel={2}
        />
      ) : null}
      {filtered.map((g) =>
        g.sections.length === 0 ? null : (
          <Stack as="section" gap="lg" key={g.id}>
            <Heading level={2}>{g.heading}</Heading>
            <p>{g.intro}</p>
            {g.sections.map((s) => (
              <Stack gap="md" key={s.caption}>
                {s.heading ? <Heading level={3}>{s.heading}</Heading> : null}
                <DataTable
                  caption={s.caption}
                  captionVisibility={s.heading ? 'hidden' : 'visible'}
                  columns={columns}
                  data={s.rows}
                  getRowId={(r) => r.code}
                  rowTone={(r) => (r.totalAsked === 0 ? 'muted' : 'default')}
                />
              </Stack>
            ))}
          </Stack>
        ),
      )}
    </Stack>
  );
}
