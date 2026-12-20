'use client';

import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  Button,
  Checkbox,
  Cluster,
  DataTable,
  EmptyState,
  FilterChip,
  Heading,
  Link,
  Pagination,
  QuestionFigure,
  Select,
  Stack,
  StandardCode,
  Switch,
  Tag,
  type DataTableColumn,
  type DataTableSort,
} from '@qb/design-system';
import type { MatchKind, QuestionRow, QuestionType, YearCount } from '@/data';
import { percent, TYPE_LABEL } from '@/lib/format';
import { altFor, questionName, type QuestionImage } from '@/lib/questionImages';
import { useStudySheet } from '@/lib/studySheet';
import { PAGE_PARAM, pageCountFor, pageRange, pageRows, pageSearch, parsePage } from '@/lib/paging';

export interface ExplorerView {
  years: YearCount[];
  rows: QuestionRow[];
}

export interface QuestionExplorerProps {
  code: string;
  /** Lettered sub-standards, for the switch; empty when there are none. */
  childCodes: string[];
  own: ExplorerView;
  withChildren: ExplorerView | null;
  /** Heading level for the two table headings (2 on a standard page, 3 inside a section). */
  headingLevel: 2 | 3;
  /**
   * Keep the page number in the URL (`?page=N`). Only one explorer on a page may set it;
   * the others page without changing the URL.
   */
  pageInUrl?: boolean;
  /**
   * Private build only (decision 25): the image of each released question by id. When set, the
   * results can show the images and every question can be picked for the study sheet.
   */
  images?: Record<string, QuestionImage>;
}

const DASH = '–';

export const HINT_CALCULATED =
  'Calculated for this site: average points earned divided by points possible (2015 constructed-response questions).';
export const HINT_CONSTRUCTED = 'Constructed response: average points earned divided by points possible, as published by NYSED.';

function pValueCell(r: QuestionRow) {
  const p = percent(r.pValue);
  if (p === null) return DASH;
  if (r.pValueCalculated) {
    return (
      <Cluster gap="xs">
        <span>{p}</span>
        <Tag hint={HINT_CALCULATED}>Calculated</Tag>
      </Cluster>
    );
  }
  if (r.questionType === 'constructed_response') {
    return (
      <Cluster gap="xs">
        <span>{p}</span>
        <Tag hint={HINT_CONSTRUCTED}>Avg. points</Tag>
      </Cluster>
    );
  }
  return p;
}

const questionColumns: Array<DataTableColumn<QuestionRow>> = [
  { id: 'year', header: 'Year', cell: (r) => r.year, sortValue: (r) => r.year, numeric: true },
  {
    id: 'question',
    header: 'Question',
    cell: (r) => (
      <Stack gap="xs">
        {r.questionIsItemId ? <StandardCode code={r.questionLabel} /> : <span>{r.questionLabel}</span>}
        {r.repeatNote ? (
          <Cluster gap="xs">
            <Tag>Repeat</Tag>
            <span>{r.repeatNote}</span>
          </Cluster>
        ) : null}
      </Stack>
    ),
    // Question numbers in numeric order, then 2013-2015 item IDs.
    sortValue: (r) => (r.questionIsItemId ? `z ${r.questionLabel}` : r.questionLabel.padStart(4, '0')),
  },
  {
    id: 'match',
    header: 'Match',
    cell: (r) => <StandardCode code={r.matchedCode} relation={r.match} former={r.matchedIsFormer} />,
    sortValue: (r) => `${r.match === 'primary' ? 0 : 1} ${r.matchedCode}`,
  },
  { id: 'type', header: 'Type', cell: (r) => TYPE_LABEL[r.questionType], sortValue: (r) => TYPE_LABEL[r.questionType] },
  { id: 'points', header: 'Points', cell: (r) => r.points ?? DASH, sortValue: (r) => r.points ?? -1, numeric: true },
  { id: 'cluster', header: 'Cluster', cell: (r) => r.cluster ?? DASH, sortValue: (r) => r.cluster ?? '' },
  { id: 'subscore', header: 'Subscore', cell: (r) => r.subscore ?? DASH, sortValue: (r) => r.subscore ?? '' },
  {
    id: 'secondary',
    header: 'Secondary standard(s)',
    cell: (r) =>
      r.secondaryCodes.length ? (
        <Stack gap="xs">
          {r.secondaryCodes.map((c) => (
            <StandardCode key={c} code={c} />
          ))}
        </Stack>
      ) : (
        DASH
      ),
    sortValue: (r) => r.secondaryCodes.join(' '),
  },
  {
    id: 'pvalue',
    header: '% correct (P-value)',
    cell: pValueCell,
    sortValue: (r) => r.pValue ?? -1,
    numeric: true,
  },
  { id: 'original', header: 'Original code', cell: (r) => <StandardCode code={r.originalCode} />, sortValue: (r) => r.originalCode },
  {
    id: 'pdf',
    header: 'Test PDF',
    cell: (r) => (
      <Link href={r.pdfUrl} external>
        {`${r.year} released questions (PDF)`}
      </Link>
    ),
  },
];

function pickLabel(r: QuestionRow): string {
  return `Add ${questionName(r.year, r.questionLabel, r.questionIsItemId)} to the study sheet`;
}

function figureCaption(r: QuestionRow): string {
  const q = r.questionIsItemId ? `item ${r.questionLabel}` : `question ${r.questionLabel}`;
  const pts = r.points === null ? null : `${r.points} ${r.points === 1 ? 'point' : 'points'}`;
  return [`${r.year}, ${q}`, TYPE_LABEL[r.questionType], pts, r.match === 'secondary' ? 'Secondary match' : null]
    .filter(Boolean)
    .join(' · ');
}

const yearColumns: Array<DataTableColumn<YearCount>> = [
  { id: 'year', header: 'Year', cell: (y) => y.year, numeric: true },
  {
    id: 'scored',
    header: 'Scored questions (full test)',
    cell: (y) => (y.scored === null ? <Tag>Released only</Tag> : y.scored),
    numeric: true,
  },
  { id: 'released', header: 'Released questions', cell: (y) => y.released, numeric: true },
  { id: 'note', header: 'Note', cell: (y) => y.releasedOnlyReason ?? DASH },
];

const DEFAULT_SORT: DataTableSort = { columnId: 'year', direction: 'descending' };

const MATCH_LABEL: Record<MatchKind, string> = { primary: 'Primary', secondary: 'Secondary' };

function csvCell(v: string | number | null): string {
  const s = v === null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: QuestionRow[]): string {
  const header = [
    'Year',
    'Question number',
    'Item ID',
    'Match',
    'Matched standard',
    'Type',
    'Points',
    'Cluster',
    'Subscore',
    'Secondary standard(s)',
    'Percent correct',
    'Percent correct calculated for this site',
    'Original code',
    'Test PDF',
    'Note',
  ];
  const lines = rows.map((r) =>
    [
      r.year,
      r.questionIsItemId ? null : r.questionLabel,
      r.questionIsItemId ? r.questionLabel : null,
      MATCH_LABEL[r.match],
      r.matchedCode,
      TYPE_LABEL[r.questionType],
      r.points,
      r.cluster,
      r.subscore,
      r.secondaryCodes.join('; '),
      percent(r.pValue),
      r.pValueCalculated ? 'yes' : 'no',
      r.originalCode,
      r.pdfUrl,
      r.repeatNote,
    ]
      .map(csvCell)
      .join(','),
  );
  return [header.join(','), ...lines].join('\r\n') + '\r\n';
}

function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function sortRows(rows: QuestionRow[], sort: DataTableSort | null): QuestionRow[] {
  if (!sort || (sort.columnId === DEFAULT_SORT.columnId && sort.direction === DEFAULT_SORT.direction)) return rows;
  const col = questionColumns.find((c) => c.id === sort.columnId);
  if (!col?.sortValue) return rows;
  const dir = sort.direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = col.sortValue!(a);
    const y = col.sortValue!(b);
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true })) * dir;
  });
}

export function QuestionExplorer({ code, childCodes, own, withChildren, headingLevel, pageInUrl = false, images }: QuestionExplorerProps) {
  const sheet = useStudySheet();
  const picked = useMemo(() => new Set(sheet.ids), [sheet.ids]);
  const [showImages, setShowImages] = useState(true);
  const imagesOn = images !== undefined && showImages;
  const columns = useMemo<Array<DataTableColumn<QuestionRow>>>(
    () =>
      images === undefined
        ? questionColumns
        : [
            {
              id: 'pick',
              header: 'Study sheet',
              cell: (r) => <Checkbox label={pickLabel(r)} checked={picked.has(r.id)} onCheckedChange={(on) => sheet.set(r.id, on)} />,
            },
            ...questionColumns,
          ],
    [images, picked, sheet],
  );
  const [includeChildren, setIncludeChildren] = useState(withChildren !== null);
  const view = includeChildren && withChildren ? withChildren : own;
  const yearOptions = view.years.map((y) => ({ value: String(y.year), label: String(y.year) }));
  const firstYear = String(view.years[0]?.year ?? '');
  const lastYear = String(view.years.at(-1)?.year ?? '');

  const [from, setFrom] = useState(firstYear);
  const [to, setTo] = useState(lastYear);
  const [types, setTypes] = useState<Set<QuestionType>>(new Set());
  const [matches, setMatches] = useState<Set<MatchKind>>(new Set());
  // Default order (decision in the brief): year newest first, then question. The rows arrive
  // in that order and the sort is stable, so sorting by year keeps the question order.
  const [sort, setSort] = useState<DataTableSort | null>(DEFAULT_SORT);

  const lo = Math.min(Number(from), Number(to));
  const hi = Math.max(Number(from), Number(to));
  const inYears = (r: QuestionRow) => r.year >= lo && r.year <= hi;
  const inTypes = (r: QuestionRow) => types.size === 0 || types.has(r.questionType);
  const inMatches = (r: QuestionRow) => matches.size === 0 || matches.has(r.match);

  const shown = useMemo(
    () => view.rows.filter((r) => inYears(r) && inTypes(r) && inMatches(r)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [view, lo, hi, types, matches],
  );
  const filtered = shown.length !== view.rows.length;

  // Paged results (design-system/docs/patterns.md): every row up to 50, then pages of 25.
  // DataTable sorts only the rows it is given, so the rows are sorted here before slicing.
  const [page, setPage] = useState(1);
  const pageCount = pageCountFor(shown.length);
  const current = Math.min(page, pageCount);
  const pageData = useMemo(() => pageRows(sortRows(shown, sort), current), [shown, sort, current]);
  const range = pageRange(shown.length, current);
  const resultsRef = useRef<HTMLDivElement>(null);

  // A change of filters, sub-standards or sort starts again at page 1 (adjusted during
  // render, as React recommends for state derived from other state).
  const [query, setQuery] = useState({ shown, sort });
  if (query.shown !== shown || query.sort !== sort) {
    setQuery({ shown, sort });
    setPage(1);
  }

  // Keep `?page` in step with the page shown. It waits until the URL has been read once.
  const urlRead = useRef(false);
  useEffect(() => {
    if (!pageInUrl || !urlRead.current) return;
    const search = pageSearch(location.search, current);
    if (location.search !== search) window.history.replaceState(null, '', `${location.pathname}${search}${location.hash}`);
  }, [pageInUrl, current]);

  // Read the page from the URL after the static HTML hydrates, and again on Back and Forward.
  useEffect(() => {
    if (!pageInUrl) return;
    const read = () => setPage(parsePage(new URLSearchParams(location.search).get(PAGE_PARAM), Infinity));
    read();
    urlRead.current = true;
    window.addEventListener('popstate', read);
    return () => {
      urlRead.current = false;
      window.removeEventListener('popstate', read);
    };
  }, [pageInUrl]);

  const changePage = (next: number) => {
    setPage(next);
    if (pageInUrl) window.history.pushState(null, '', `${location.pathname}${pageSearch(location.search, next)}${location.hash}`);
  };

  // Pagination renders real links; with JavaScript a plain click changes the page in place,
  // so the filters and sort stay as they are. Modified clicks (new tab) keep the link.
  const onPageLinkClick = (e: MouseEvent<HTMLDivElement>) => {
    const link = (e.target as Element).closest('nav a[href]');
    if (!(link instanceof HTMLAnchorElement)) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    changePage(parsePage(new URL(link.href).searchParams.get(PAGE_PARAM), pageCount));
    resultsRef.current?.scrollIntoView({ block: 'start' });
  };

  const toggle = <T,>(set: Set<T>, value: T, on: boolean) => {
    const next = new Set(set);
    if (on) next.add(value);
    else next.delete(value);
    return next;
  };
  const clear = () => {
    setFrom(firstYear);
    setTo(lastYear);
    setTypes(new Set());
    setMatches(new Set());
  };

  const scope = includeChildren && withChildren ? `${code} and its sub-standards` : code;
  const typeValues: QuestionType[] = ['multiple_choice', 'constructed_response'];
  const matchValues: MatchKind[] = ['primary', 'secondary'];

  return (
    <Stack gap="2xl">
      {withChildren ? (
        <Switch
          label={`Include sub-standards (${childCodes.join(', ')})`}
          checked={includeChildren}
          onCheckedChange={setIncludeChildren}
        />
      ) : null}

      <Stack as="section" gap="md">
        <Heading level={headingLevel}>Questions by year</Heading>
        <p>
          Scored questions are the questions on the whole test, from NYSED&apos;s full-test maps (primary standard only).
          Years marked &quot;Released only&quot; have no matching map, so only released questions are counted.
        </p>
        <DataTable
          caption={`Questions on ${scope} by year`}
          columns={yearColumns}
          data={view.years}
          getRowId={(y) => String(y.year)}
        />
      </Stack>

      <Stack as="section" gap="lg">
        <Heading level={headingLevel}>Released questions</Heading>
        {images !== undefined ? (
          <Stack gap="sm">
            <Switch label="Show question images" checked={showImages} onCheckedChange={setShowImages} />
            <p>Tick a question to add it to the study sheet. Picks are kept in this browser until you clear them.</p>
          </Stack>
        ) : null}
        <Stack gap="md">
          <Cluster gap="md" align="end">
            <Select label="From year" options={yearOptions} value={from} onValueChange={setFrom} />
            <Select label="To year" options={yearOptions} value={to} onValueChange={setTo} />
          </Cluster>
          <Stack gap="sm">
            <Heading level={3}>Question type</Heading>
            <Cluster gap="sm">
              {typeValues.map((t) => (
                <FilterChip
                  key={t}
                  label={TYPE_LABEL[t]}
                  count={view.rows.filter((r) => r.questionType === t && inYears(r) && inMatches(r)).length}
                  pressed={types.has(t)}
                  onPressedChange={(on) => setTypes(toggle(types, t, on))}
                />
              ))}
            </Cluster>
          </Stack>
          <Stack gap="sm">
            <Heading level={3}>Match</Heading>
            <Cluster gap="sm">
              {matchValues.map((m) => (
                <FilterChip
                  key={m}
                  label={MATCH_LABEL[m]}
                  count={view.rows.filter((r) => r.match === m && inYears(r) && inTypes(r)).length}
                  pressed={matches.has(m)}
                  onPressedChange={(on) => setMatches(toggle(matches, m, on))}
                />
              ))}
            </Cluster>
          </Stack>
          <Cluster gap="sm">
            <Button
              variant="primary"
              disabled={shown.length === 0}
              onClick={() => download(`${code}-released-questions.csv`, toCsv(sortRows(shown, sort)))}
            >
              Download CSV
            </Button>
            {filtered ? <Button onClick={clear}>Clear filters</Button> : null}
          </Cluster>
          <p>
            Showing {shown.length} of {view.rows.length} released questions.
          </p>
        </Stack>
        {shown.length === 0 && view.rows.length > 0 ? (
          <EmptyState
            title="No questions match these filters"
            description="Widen the year range or turn off a filter."
            action={<Button onClick={clear}>Clear filters</Button>}
          />
        ) : (
          <div ref={resultsRef} onClick={onPageLinkClick}>
            <Stack gap="md">
              {imagesOn ? (
                <Stack as="ul" gap="lg">
                  {pageData.map((r) => {
                    const im = images[r.id];
                    return (
                      <li key={r.id}>
                        {im ? (
                          <QuestionFigure
                            src={im.src}
                            width={im.width}
                            height={im.height}
                            alt={altFor(r.year, r.questionLabel, r.questionIsItemId)}
                            caption={figureCaption(r)}
                            action={<Checkbox label={pickLabel(r)} checked={picked.has(r.id)} onCheckedChange={(on) => sheet.set(r.id, on)} />}
                          />
                        ) : (
                          <p>{`${figureCaption(r)}: no image.`}</p>
                        )}
                      </li>
                    );
                  })}
                </Stack>
              ) : (
                <DataTable
                  caption={`Released questions on ${scope}`}
                  columns={columns}
                  data={pageData}
                  getRowId={(r) => r.id}
                  emptyMessage={`No released questions on ${scope}.`}
                  initialSort={DEFAULT_SORT}
                  onSortChange={setSort}
                />
              )}
              {pageCount > 1 ? (
                <Stack gap="sm">
                  <p>{`Showing ${range.first}${DASH}${range.last} of ${shown.length}`}</p>
                  <Pagination
                    page={current}
                    pageCount={pageCount}
                    getHref={(p) => (p === 1 ? '?' : `?${PAGE_PARAM}=${p}`)}
                    label="Pages of released questions"
                  />
                </Stack>
              ) : null}
            </Stack>
          </div>
        )}
        <Stack as="ul" gap="xs">
          <li>Percent correct is NYSED&apos;s P-value shown as a percentage. A dash means NYSED published none; it is never 0.</li>
          <li>&quot;Avg. points&quot;: {HINT_CONSTRUCTED}</li>
          <li>&quot;Calculated&quot;: {HINT_CALCULATED}</li>
          <li>Questions from 2013 to 2015 show NYSED&apos;s item ID, because those released PDFs print no question numbers.</li>
          <li>&quot;Secondary&quot; marks a question whose secondary standard is this one; it is listed here but not counted above.</li>
        </Stack>
      </Stack>
    </Stack>
  );
}
