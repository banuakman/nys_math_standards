import type { ReactNode } from 'react';
import type { SpaceGap } from '../../../generated/tokens';
import { gapStyle } from '../gap';
import styles from './Grid.module.css';

export type GridItemWidth = 'quarter' | 'third' | 'half';
export type GridElement = 'div' | 'ul';

export interface GridProps {
  children: ReactNode;
  /**
   * The narrowest an item may get, as a share of the page width token. Items fill the row
   * and wrap when they would get narrower.
   * @default 'quarter'
   */
  minItemWidth?: GridItemWidth;
  /** Space between items. Space token names only. @default 'lg' */
  gap?: SpaceGap;
  /** Use ul when the children are li elements. @default 'div' */
  as?: GridElement;
}

/**
 * Grid: a responsive grid of equal items that reflows to fit the width.
 *
 * Use when: a varying number of similar items, such as standard summary cards, fills the page.
 * Don't use when: the count is fixed and must not reflow (use Columns); items are records
 * to compare by field (use DataTable); items are small chips (use Cluster).
 * Options: minItemWidth (quarter | third | half), gap (space token), as (div | ul).
 */
export function Grid({ children, minItemWidth = 'quarter', gap = 'lg', as: Element = 'div' }: GridProps) {
  return (
    <Element className={styles.grid} data-min={minItemWidth} style={gapStyle(gap)}>
      {children}
    </Element>
  );
}
