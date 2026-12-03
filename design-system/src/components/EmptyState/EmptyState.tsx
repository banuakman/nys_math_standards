import type { ReactNode } from 'react';
import { Heading } from '../Heading/Heading';
import styles from './EmptyState.module.css';

export type EmptyStateHeadingLevel = 2 | 3;

export interface EmptyStateProps {
  /** What is empty, as a short sentence, such as "No released questions on this standard yet". */
  title: string;
  /** Why it is empty or what to try next. @default undefined */
  description?: string;
  /** One optional action, such as a Button that clears the filters. @default undefined */
  action?: ReactNode;
  /**
   * The title's Heading level: 2 when the empty state replaces a whole section, 3 when it
   * sits inside a section that already has a level 2 heading.
   * @default 3
   */
  headingLevel?: EmptyStateHeadingLevel;
}

/**
 * EmptyState: what a region shows when it has nothing to display.
 *
 * Use when: a list, table or search returns no results, such as a standard with no released questions.
 * Don't use when: the region is loading or failed to load (not yet in this system); a table only
 * needs a one-line message (use DataTable's emptyMessage).
 * Options: title, description, action, headingLevel (2 | 3).
 *
 * Notes: composes Heading for the title. First built from the context kit as the benchmark 4.6 test.
 */
export function EmptyState({ title, description, action, headingLevel = 3 }: EmptyStateProps) {
  return (
    <div className={styles.root}>
      <Heading level={headingLevel}>{title}</Heading>
      {description ? <p className={styles.description}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
