import type { ReactNode } from 'react';
import type { SpaceGap } from '../../../generated/tokens';
import { gapStyle } from '../gap';
import styles from './Stack.module.css';

export type StackElement = 'div' | 'section' | 'ul' | 'ol';
export type StackAlign = 'stretch' | 'start' | 'center' | 'end';

export interface StackProps {
  children: ReactNode;
  /** Space between children. Space token names only. @default 'md' */
  gap?: SpaceGap;
  /** Horizontal alignment of children. @default 'stretch' */
  align?: StackAlign;
  /** The element to render. Use ul or ol when the children are li elements. @default 'div' */
  as?: StackElement;
}

/**
 * Stack: children in a vertical column with one gap between them.
 *
 * Use when: content flows top to bottom, such as a form, a list of results or page sections.
 * Don't use when: items sit side by side (use Cluster, Split, Columns or Grid).
 * Options: gap (space token), align (stretch | start | center | end), as (div | section | ul | ol).
 */
export function Stack({ children, gap = 'md', align = 'stretch', as: Element = 'div' }: StackProps) {
  return (
    <Element className={styles.stack} data-align={align} style={gapStyle(gap)}>
      {children}
    </Element>
  );
}
