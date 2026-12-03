import type { ComponentPropsWithRef, ReactNode } from 'react';
import { VisuallyHidden } from '../../internal/VisuallyHidden';
import styles from './Link.module.css';

/** Native attributes passed through (aria-*, data-*, ref, event handlers) so Base UI can compose it, e.g. as a Tooltip trigger. className, style, target and rel are not accepted. */
type PassThrough = Omit<ComponentPropsWithRef<'a'>, 'className' | 'style' | 'children' | 'href' | 'target' | 'rel'>;

export interface LinkProps extends PassThrough {
  /** Where the link goes. */
  href: string;
  /** The link text. Say where it goes, such as "2024 test PDF", never "click here". */
  children: ReactNode;
  /**
   * Opens in a new tab and tells screen readers so. Use for the NYSED test PDFs.
   * @default false
   */
  external?: boolean;
}

/**
 * Link: navigation to another page or file.
 *
 * Use when: the user goes somewhere else, such as a standard's page or a test PDF on the NYSED site.
 * Don't use when: the user performs an action on this page (use Button).
 * Options: external (opens in a new tab with a screen-reader note).
 *
 * Notes: A native <a>: Base UI has no link primitive and the native element already
 * carries the right role and keyboard behaviour.
 */
export function Link({ href, children, external = false, ...rest }: LinkProps) {
  return (
    <a
      {...rest}
      href={href}
      className={styles.link}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
      {external ? <VisuallyHidden> (opens in a new tab)</VisuallyHidden> : null}
    </a>
  );
}
