import { Tag } from '../Tag/Tag';
import styles from './StandardCode.module.css';

export type StandardRelation = 'primary' | 'secondary';

export interface StandardCodeProps {
  /** The standard code as printed, such as "NY-7.EE.4a" or "7.SP.1". */
  code: string;
  /**
   * primary: the question's main standard. secondary: an extra standard the question
   * also measures; shown with a "Secondary" notice tag (project decision 3).
   * @default 'primary'
   */
  relation?: StandardRelation;
  /**
   * The Common Core code the source printed, when it differs from `code`. Always
   * shown, because the original code is kept (project decision 2). @default undefined
   */
  originalCode?: string;
  /** Marks a standard tested before 2023 that is no longer in Grade 7. @default false */
  former?: boolean;
}

/**
 * StandardCode: a learning-standard code in monospace, with its markers.
 *
 * Use when: showing any standard code or item ID, in a table cell, a heading or a list.
 * Don't use when: the text is not a code (use plain text or Tag).
 * Options: relation (primary | secondary), originalCode, former.
 *
 * Notes: A native <code>; composes Tag for the "Secondary" and "Former standard" markers.
 */
export function StandardCode({ code, relation = 'primary', originalCode, former = false }: StandardCodeProps) {
  return (
    <span className={styles.root}>
      <code className={styles.code}>{code}</code>
      {originalCode && originalCode !== code ? (
        <span className={styles.original}>
          (printed as <code className={styles.code}>{originalCode}</code>)
        </span>
      ) : null}
      {relation === 'secondary' ? <Tag tone="notice">Secondary</Tag> : null}
      {former ? <Tag tone="notice">Former standard</Tag> : null}
    </span>
  );
}
