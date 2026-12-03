import type { ReactElement } from 'react';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { tokenValues } from '../../../generated/tokens';
import styles from './Tooltip.module.css';

/** The gap between the trigger and the hint, from the space-gap-xs token. */
const SIDE_OFFSET = Number.parseFloat(tokenValues['space-gap-xs']);

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  /** A short supplementary hint, one sentence at most. */
  content: string;
  /**
   * The element the hint describes: a Button, Link or FilterChip (they pass Base UI's
   * props through). It must already have its own accessible name.
   */
  children: ReactElement;
  /** @default 'top' */
  side?: TooltipSide;
}

/**
 * Tooltip: a short hint that appears on hover and keyboard focus.
 *
 * Use when: a focusable control or code needs a one-line supplement, such as a standard's full text.
 * Don't use when: the information is needed to complete the task (show it on the page);
 * the trigger is not focusable; the content has links or buttons.
 * Options: side (top | bottom | left | right).
 *
 * Notes: Wraps Base UI Tooltip, which owns hover and focus timing, Escape and positioning.
 */
export function Tooltip({ content, children, side = 'top' }: TooltipProps) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={SIDE_OFFSET}>
          <BaseTooltip.Popup className={styles.popup}>{content}</BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
}
