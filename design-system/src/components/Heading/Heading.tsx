import type { ReactNode } from 'react';
import styles from './Heading.module.css';

export type HeadingLevel = 1 | 2 | 3;

export interface HeadingProps {
  /** The heading text. */
  children: ReactNode;
  /**
   * The level in the page outline, which also sets the size: 1 is the page title
   * (font-size-title), 2 a section (font-size-heading), 3 a subsection or
   * region such as an empty state (font-size-body-large). Required, so the outline
   * is always a decision.
   */
  level: HeadingLevel;
}

/**
 * Heading: a title in the page outline, sized from the type scale by its level.
 *
 * Use when: naming a page (level 1, once per page), a section (level 2) or a region
 * inside a section (level 3).
 * Don't use when: the text only needs emphasis (use body text with strong weight); the
 * text labels a form field (use the component's label); a table needs a title (use
 * DataTable's caption).
 * Options: level (1 | 2 | 3).
 *
 * Notes: renders h1, h2 or h3. Size follows level; there is no separate size prop, so the
 * visual hierarchy always matches the outline.
 */
export function Heading({ children, level }: HeadingProps) {
  const Element = `h${level}` as const;
  return (
    <Element className={styles.heading} data-level={level}>
      {children}
    </Element>
  );
}
