import type { MouseEventHandler, ReactNode } from 'react';
import { Button as BaseButton } from '@base-ui/react/button';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';
export type ButtonType = 'button' | 'submit' | 'reset';

export interface ButtonProps {
  /** The visible label. Keep it to a verb and an object, such as "Export worksheet". */
  children: ReactNode;
  /**
   * primary: the one main action on a view (accent). secondary: every other action.
   * danger: destructive actions only, such as "Remove all questions".
   * @default 'secondary'
   */
  variant?: ButtonVariant;
  /** @default 'button' */
  type?: ButtonType;
  /** @default false */
  disabled?: boolean;
  /** Called when the button is pressed. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

/**
 * Button: an action the user takes on this view.
 *
 * Use when: the user submits, applies, exports or otherwise acts on this page.
 * Don't use when: the user goes to another page or a PDF (use Link); the user
 * turns a filter on or off (use FilterChip); the user changes a setting that
 * applies at once (use Switch).
 * Options: variant (primary | secondary | danger), type (button | submit | reset), disabled.
 * Wraps Base UI Button, which owns focus, keyboard and disabled semantics.
 */
export function Button({
  children,
  variant = 'secondary',
  type = 'button',
  disabled = false,
  onClick,
}: ButtonProps) {
  return (
    <BaseButton
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={styles.button}
      data-variant={variant}
    >
      {children}
    </BaseButton>
  );
}
