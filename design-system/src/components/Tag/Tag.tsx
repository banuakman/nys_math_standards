import type { ReactNode } from 'react';
import { Button as BaseButton } from '@base-ui/react/button';
import { Tooltip } from '../Tooltip/Tooltip';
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
  /**
   * A one-sentence explanation shown in a Tooltip on hover and keyboard focus, such as
   * how a value was calculated. When set, the tag becomes focusable so keyboard users can
   * reach the hint. The page must also say it in text: tooltips need JavaScript and do not
   * open on touch.
   * @default undefined
   */
  hint?: string;
}

/**
 * Tag: a short label on an item, optionally with a hint.
 *
 * Use when: an item needs a one- or two-word marker, such as "Secondary", "Former standard" or "Repeat";
 * with hint, when the marker needs a one-sentence explanation, such as "Calculated" next to a p-value.
 * Don't use when: the user can click it to filter (use FilterChip); the text is a
 * standard code (use StandardCode); the text is a full sentence.
 * Options: tone (neutral | notice | danger), hint. There is no accent tone: accent is for
 * links, selection and the one primary action.
 *
 * Notes: A native <span>. With hint it is a Base UI Button (focusable, type="button", does
 * nothing on press) used as the trigger of Tooltip, which owns the hover and focus timing
 * and wires aria-describedby.
 */
export function Tag({ children, tone = 'neutral', hint }: TagProps) {
  if (hint) {
    return (
      <Tooltip content={hint}>
        <BaseButton className={styles.hinted} data-tone={tone}>
          {children}
        </BaseButton>
      </Tooltip>
    );
  }
  return (
    <span className={styles.tag} data-tone={tone}>
      {children}
    </span>
  );
}
