import type { ReactNode } from 'react';
import type { SpaceGap } from '../../../generated/tokens';
import { gapStyle } from '../gap';
import styles from './Split.module.css';

export type SplitSide = 'start' | 'end';

export interface SplitProps {
  /** The narrow part, such as a filter panel. */
  side: ReactNode;
  /** The wide part, such as the results table. */
  main: ReactNode;
  /** Which edge the narrow part sits on. @default 'start' */
  sidePosition?: SplitSide;
  /** Space between the two parts. Space token names only. @default '2xl' */
  gap?: SpaceGap;
}

/**
 * Split: two parts side by side, a narrow one and a wide one; they stack when the
 * main part would get narrower than half the row.
 *
 * Use when: a filter panel or summary sits beside the main content.
 * Don't use when: there are more than two parts or the parts are equal (use Columns or Grid);
 * the items are a row of chips or buttons (use Cluster).
 * Options: sidePosition (start | end), gap (space token).
 *
 * Notes: The narrow part's width is a quarter of the page width token; no breakpoints are needed.
 */
export function Split({ side, main, sidePosition = 'start', gap = '2xl' }: SplitProps) {
  return (
    <div className={styles.split} data-side={sidePosition} style={gapStyle(gap)}>
      <div className={styles.side}>{side}</div>
      <div className={styles.main}>{main}</div>
    </div>
  );
}
