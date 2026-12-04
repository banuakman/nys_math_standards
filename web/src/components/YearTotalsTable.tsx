'use client';

import { DataTable, Tag, type DataTableColumn } from '@qb/design-system';
import type { YearTotal } from '@/data';

const columns: Array<DataTableColumn<YearTotal>> = [
  { id: 'year', header: 'Year', cell: (t) => t.year, numeric: true },
  { id: 'scored', header: 'Scored questions (full test)', cell: (t) => (t.scored === null ? <Tag>Released only</Tag> : t.scored), numeric: true },
  { id: 'released', header: 'Released questions', cell: (t) => t.released, numeric: true },
];

export function YearTotalsTable({ totals }: { totals: YearTotal[] }) {
  return <DataTable caption="Grade 7 questions per year: whole test and released" columns={columns} data={totals} getRowId={(t) => String(t.year)} />;
}
