import type { ReactNode } from 'react';
import type { SpaceGap } from '../../../generated/tokens';
import { gapStyle } from '../gap';
import styles from './Columns.module.css';

export type ColumnCount = 2 | 3 | 4;

export interface ColumnsProps {
  children: ReactNode;
  /** Number of equal columns. They never reflow; use Grid when they must. @default 2 */
  count?: ColumnCount;
  /** Space between columns and rows. Space token names only. @default 'lg' */
  gap?: SpaceGap;
}

/**
 * Columns: a fixed number of equal-width columns.
 *
 * Use when: a small, known number of blocks must sit side by side at every width, such as
 * two summary numbers.
 * Don't use when: the number of items varies or the layout must reflow on narrow screens
 * (use Grid); one part is narrow and one wide (use Split).
 * Options: count (2 | 3 | 4), gap (space token).
 */
export function Columns({ children, count = 2, gap = 'lg' }: ColumnsProps) {
  return (
    <div className={styles.columns} data-count={count} style={gapStyle(gap)}>
      {children}
    </div>
  );
}
