import { useMemo, type ReactNode } from 'react';
import { Button as BaseButton } from '@base-ui/react/button';
import {
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from '@tanstack/react-table';
import { VisuallyHidden } from '../../internal/VisuallyHidden';
import styles from './DataTable.module.css';

export type SortDirection = 'ascending' | 'descending';
export type CaptionVisibility = 'visible' | 'hidden';

export interface DataTableColumn<TData extends RowData> {
  /** Stable id, also used by initialSort. */
  id: string;
  /** Column header text. */
  header: string;
  /** What the cell shows for a row. */
  cell: (row: TData) => ReactNode;
  /** Value to sort by. When set, the header becomes a sort button (needs JavaScript). */
  sortValue?: (row: TData) => string | number;
  /** numeric right-aligns the column and uses tabular numerals. @default false */
  numeric?: boolean;
}

export interface DataTableProps<TData extends RowData> {
  /** What the table lists, such as "Released questions for NY-7.EE.4". Required for screen readers. */
  caption: string;
  /** hidden keeps the caption for screen readers only, when a heading above already says it. @default 'visible' */
  captionVisibility?: CaptionVisibility;
  /** The columns, in order. */
  columns: Array<DataTableColumn<TData>>;
  /** The rows. */
  data: TData[];
  /** A stable id for each row, such as the question record id. */
  getRowId: (row: TData) => string;
  /** Shown in a single cell when data is empty. @default 'No rows to show.' */
  emptyMessage?: string;
  /** The sort applied before any user interaction, also in server HTML. @default undefined */
  initialSort?: { columnId: string; direction: SortDirection };
}

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric },
});

/**
 * DataTable: rows of records with the same fields, such as released questions.
 *
 * Use when: the user compares records across the same columns, such as year, question number,
 * standard and p-value.
 * Don't use when: items are not comparable or have one field each (use Stack); the layout is
 * not tabular data (use Columns or Grid).
 * Options: caption, captionVisibility (visible | hidden), columns (header, cell, sortValue,
 * numeric), emptyMessage, initialSort.
 *
 * Notes: Renders a real <table> with <caption> and <th scope="col"> in server HTML, so it reads
 * without JavaScript. TanStack Table handles sorting; Base UI Button is the sort control.
 */
export function DataTable<TData extends RowData>({
  caption,
  captionVisibility = 'visible',
  columns,
  data,
  getRowId,
  emptyMessage = 'No rows to show.',
  initialSort,
}: DataTableProps<TData>) {
  const columnDefs = useMemo(
    () =>
      columns.map(
        (col): ColumnDef<typeof features, TData> => ({
          id: col.id,
          header: col.header,
          accessorFn: (row: TData) => (col.sortValue ? col.sortValue(row) : ''),
          cell: ({ row }) => col.cell(row.original),
          enableSorting: Boolean(col.sortValue),
          sortFn: 'alphanumeric',
          sortDescFirst: false,
        }),
      ),
    [columns],
  );
  const initialSorting: SortingState = initialSort
    ? [{ id: initialSort.columnId, desc: initialSort.direction === 'descending' }]
    : [];

  const table = useTable({
    features,
    columns: columnDefs,
    data,
    getRowId: (row: TData) => getRowId(row),
    initialState: { sorting: initialSorting },
  });

  const numericById = new Map(columns.map((c) => [c.id, Boolean(c.numeric)]));
  const rows = table.getRowModel().rows;

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <caption className={captionVisibility === 'hidden' ? styles.hiddenCaption : styles.caption}>
          {caption}
        </caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const sorted = header.column.getIsSorted();
                const ariaSort = sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined;
                const numeric = numericById.get(header.column.id);
                return (
                  <th
                    key={header.id}
                    scope="col"
                    className={styles.th}
                    data-numeric={numeric || undefined}
                    aria-sort={header.column.getCanSort() ? (ariaSort ?? 'none') : undefined}
                  >
                    {header.column.getCanSort() ? (
                      <BaseButton className={styles.sortButton} onClick={header.column.getToggleSortingHandler()}>
                        <table.FlexRender header={header} />
                        <span aria-hidden="true" className={styles.sortIcon}>
                          {sorted === 'asc' ? '▲' : sorted === 'desc' ? '▼' : '↕'}
                        </span>
                        <VisuallyHidden>, sort</VisuallyHidden>
                      </BaseButton>
                    ) : (
                      <table.FlexRender header={header} />
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className={styles.empty} colSpan={columns.length}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className={styles.row}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id} className={styles.td} data-numeric={numericById.get(cell.column.id) || undefined}>
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
