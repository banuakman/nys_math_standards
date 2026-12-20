import type { ReactNode } from 'react';
import styles from './QuestionFigure.module.css';

export interface QuestionFigureProps {
  /** URL of the question image. */
  src: string;
  /** Text alternative for the image. Required: say at least which question it is. */
  alt: string;
  /** Width the image is shown at, in CSS pixels (keeps its printed size). */
  width: number;
  /** Height the image is shown at, in CSS pixels. */
  height: number;
  /** One line naming the question, such as "2019, question 14 · Multiple choice · 1 point". */
  caption: string;
  /** A control beside the caption, such as a Checkbox. Hidden on paper. @default undefined */
  action?: ReactNode;
  /** A line under the image, such as the source. @default undefined */
  footnote?: string;
  /** lazy waits until the image is near the screen; eager loads it at once (a page meant for printing). @default lazy */
  loading?: QuestionFigureLoading;
}

export type QuestionFigureLoading = 'lazy' | 'eager';

/**
 * QuestionFigure: one test question shown as its image, with a caption line.
 *
 * Use when: showing a released test question as a picture, on a page or on a printed sheet.
 * Don't use when: the item is a row compared field by field with others (use DataTable);
 * the picture is decoration (use a plain image with empty alt text).
 * Options: action (a control beside the caption), footnote (a line under the image),
 * loading (lazy by default; eager on a page meant for printing, so every image is there).
 *
 * Notes: Renders a <figure> with a <figcaption>; the image never grows past
 * its width or the column. On screen it is framed like EmptyState (border-default,
 * radius-surface, surface background); on paper the frame and the action are dropped and
 * the figure is kept on one page. With no action or footnote those parts render nothing.
 */
export function QuestionFigure({ src, alt, width, height, caption, action, footnote, loading = 'lazy' }: QuestionFigureProps) {
  return (
    <figure className={styles.figure}>
      <div className={styles.bar}>
        <figcaption className={styles.caption}>{caption}</figcaption>
        {action ? <div className={styles.action}>{action}</div> : null}
      </div>
      <img className={styles.image} src={src} alt={alt} width={width} height={height} loading={loading} decoding="async" />
      {footnote ? <p className={styles.footnote}>{footnote}</p> : null}
    </figure>
  );
}
