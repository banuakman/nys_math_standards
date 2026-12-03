import type { ReactNode } from 'react';
import type { SpaceGap } from '../../../generated/tokens';
import { gapStyle } from '../gap';
import styles from './Page.module.css';

export type PageElement = 'main' | 'div';

export interface PageProps {
  children: ReactNode;
  /** Space between the page's top-level sections. Space token names only. @default 'xl' */
  gap?: SpaceGap;
  /** Use main once per page for the main content; div for other page-width bands. @default 'main' */
  as?: PageElement;
}

/**
 * Page: the centred, width-limited column that holds a page's content.
 *
 * Use when: wrapping the content of every page, once.
 * Don't use when: laying out content inside the page (use Stack, Split, Columns or Grid).
 * Options: gap (space token), as (main | div).
 *
 * Notes: Max width is the size-page-max token; side padding is the space-inset-page token.
 */
export function Page({ children, gap = 'xl', as: Element = 'main' }: PageProps) {
  return (
    <Element className={styles.page} style={gapStyle(gap)}>
      {children}
    </Element>
  );
}
