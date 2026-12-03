import type { ReactNode } from 'react';
import styles from './Tag.module.css';

export type TagTone = 'neutral' | 'notice' | 'danger';

export interface TagProps {
  /** One or two words, such as "Secondary" or "Former standard". */
  children: ReactNode;
  /**
   * neutral: plain metadata. notice: information that needs attention, such as
   * "Secondary" and "Former standard". danger: errors only.
   * @default 'neutral'
   */
  tone?: TagTone;
}

/**
 * Tag: a short, non-interactive label on an item.
 *
 * Use when: an item needs a one- or two-word marker, such as "Secondary", "Former standard" or "Repeat".
 * Don't use when: the user can click it to filter (use FilterChip); the text is a
 * standard code (use StandardCode); the text is a full sentence.
 * Options: tone (neutral | notice | danger). There is no accent tone: accent is for
 * links, selection and the one primary action.
 *
 * Notes: A native <span>: it has no behaviour to wrap.
 */
export function Tag({ children, tone = 'neutral' }: TagProps) {
  return (
    <span className={styles.tag} data-tone={tone}>
      {children}
    </span>
  );
}
