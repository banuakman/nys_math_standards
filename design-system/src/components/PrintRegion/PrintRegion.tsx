import type { ReactNode } from 'react';
import styles from './PrintRegion.module.css';

export type PrintBehaviour = 'hide' | 'keep-together' | 'new-page';

export interface PrintRegionProps {
  /**
   * What happens to the region on paper: hide (screen only, such as the site header and
   * controls), keep-together (never split across two pages), new-page (starts a new page).
   */
  print: PrintBehaviour;
  children: ReactNode;
}

/**
 * PrintRegion: a block whose behaviour on paper differs from the screen.
 *
 * Use when: a page is meant to be printed (a study sheet) and a region must be left off
 * paper, kept on one page, or start a new page.
 * Don't use when: the page is not meant to be printed; hiding something on screen (render
 * it conditionally instead); spacing or layout (use Stack and the other layout components).
 * Options: print = hide | keep-together | new-page.
 *
 * Notes: Renders a <div> that changes nothing on screen. Only `@media print` rules apply:
 * display none, break-inside avoid, or break-before page. It reads no tokens.
 */
export function PrintRegion({ print, children }: PrintRegionProps) {
  return (
    <div className={styles.region} data-print={print}>
      {children}
    </div>
  );
}
