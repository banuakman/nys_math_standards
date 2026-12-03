import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Link } from '../Link/Link';
import { StandardCode } from '../StandardCode/StandardCode';
import { DataTable, type DataTableColumn } from './DataTable';

// Example rows for the inventory only. Not taken from data/items.json.
type Question = {
  id: string;
  year: number;
  question: string;
  standard: string;
  relation: 'primary' | 'secondary';
  pValue: number | null;
};

const rows: Question[] = [
  { id: 'ex-1', year: 2024, question: '12', standard: 'NY-7.EE.4a', relation: 'primary', pValue: 0.62 },
  { id: 'ex-2', year: 2019, question: '7', standard: 'NY-7.EE.4a', relation: 'primary', pValue: 0.48 },
  { id: 'ex-3', year: 2023, question: '30', standard: 'NY-7.EE.4a', relation: 'secondary', pValue: 0.55 },
  { id: 'ex-4', year: 2015, question: 'Item 1', standard: 'NY-7.EE.4a', relation: 'primary', pValue: null },
];

const columns: Array<DataTableColumn<Question>> = [
  { id: 'year', header: 'Year', cell: (r) => r.year, sortValue: (r) => r.year, numeric: true },
  { id: 'question', header: 'Question', cell: (r) => r.question },
  { id: 'standard', header: 'Standard', cell: (r) => <StandardCode code={r.standard} relation={r.relation} /> },
  {
    id: 'pValue',
    header: 'P-value',
    cell: (r) => (r.pValue === null ? '—' : r.pValue.toFixed(2)),
    sortValue: (r) => r.pValue ?? -1,
    numeric: true,
  },
  { id: 'pdf', header: 'Test PDF', cell: (r) => <Link href="#pdf" external>{`${r.year} PDF`}</Link> },
];

const meta = {
  title: 'Components/DataTable',
  component: DataTable<Question>,
  args: {
    caption: 'Released questions on NY-7.EE.4a (example data)',
    columns,
    data: rows,
    getRowId: (r: Question) => r.id,
  },
} satisfies Meta<typeof DataTable<Question>>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SortedByYearDescending: Story = { args: { initialSort: { columnId: 'year', direction: 'descending' } } };
export const HiddenCaption: Story = { args: { captionVisibility: 'hidden' } };
export const Empty: Story = { args: { data: [], emptyMessage: 'No released questions on this standard yet.' } };

/** Clicking a sortable header sorts the rows and updates aria-sort. */
export const SortsOnClick: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const yearHeader = canvas.getByRole('columnheader', { name: /Year/ });
    await expect(yearHeader).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(canvas.getByRole('button', { name: /Year/ }));
    await expect(yearHeader).toHaveAttribute('aria-sort', 'ascending');
    const firstCell = canvas.getAllByRole('row')[1]?.querySelector('td');
    await expect(firstCell).toHaveTextContent('2015');
  },
};

/** rowTone="muted" greys rows with nothing to show, such as a standard with no released questions. */
export const MutedRows: Story = {
  args: { rowTone: (r: Question) => (r.pValue === null ? 'muted' : 'default') },
  play: async ({ canvasElement }) => {
    const rowsEls = within(canvasElement).getAllByRole('row');
    await expect(rowsEls.filter((r) => r.getAttribute('data-tone') === 'muted')).toHaveLength(1);
  },
};

/** onSortChange reports the user's sort, for example so a CSV export follows the order on screen. */
export const ReportsSortChange: Story = {
  args: { onSortChange: fn() },
  play: async ({ canvasElement, args }) => {
    const yearHeader = within(canvasElement).getByRole('columnheader', { name: /Year/ });
    await userEvent.click(within(yearHeader).getByRole('button'));
    await expect(args.onSortChange).toHaveBeenCalledWith({ columnId: 'year', direction: 'ascending' });
  },
};
