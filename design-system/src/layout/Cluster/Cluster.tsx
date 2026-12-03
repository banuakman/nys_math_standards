import type { ReactNode } from 'react';
import type { SpaceGap } from '../../../generated/tokens';
import { gapStyle } from '../gap';
import styles from './Cluster.module.css';

export type ClusterJustify = 'start' | 'center' | 'end' | 'space-between';
export type ClusterAlign = 'center' | 'start' | 'end' | 'baseline';
export type ClusterElement = 'div' | 'ul';

export interface ClusterProps {
  children: ReactNode;
  /** Space between items, both across and between wrapped lines. Space token names only. @default 'sm' */
  gap?: SpaceGap;
  /** @default 'start' */
  justify?: ClusterJustify;
  /** @default 'center' */
  align?: ClusterAlign;
  /** Use ul when the children are li elements. @default 'div' */
  as?: ClusterElement;
}

/**
 * Cluster: a row of items that wraps onto more lines when it runs out of room.
 *
 * Use when: a group of chips, tags or buttons sits in a row of unknown length.
 * Don't use when: there are exactly two parts with different widths (use Split); items
 * must line up in columns (use Columns or Grid); content flows vertically (use Stack).
 * Options: gap (space token), justify (start | center | end | space-between),
 * align (center | start | end | baseline), as (div | ul).
 */
export function Cluster({ children, gap = 'sm', justify = 'start', align = 'center', as: Element = 'div' }: ClusterProps) {
  return (
    <Element className={styles.cluster} data-justify={justify} data-align={align} style={gapStyle(gap)}>
      {children}
    </Element>
  );
}
