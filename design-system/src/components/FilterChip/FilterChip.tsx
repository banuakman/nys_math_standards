import { Toggle } from '@base-ui/react/toggle';
import styles from './FilterChip.module.css';

export interface FilterChipProps {
  /** The filter's name, such as "2024" or "Multiple choice". */
  label: string;
  /** How many results this filter matches. Shown with tabular numerals. @default undefined */
  count?: number;
  /** Whether the filter is on, for a controlled chip. @default undefined */
  pressed?: boolean;
  /** Whether the filter starts on, for an uncontrolled chip. @default false */
  defaultPressed?: boolean;
  /** Called with the new state when the user turns the filter on or off. */
  onPressedChange?: (pressed: boolean) => void;
  /** @default false */
  disabled?: boolean;
}

/**
 * FilterChip: a filter the user turns on or off.
 *
 * Use when: the user narrows a list by a short value, such as a year or a question type,
 * and several chips can be on at once.
 * Don't use when: the user runs an action (use Button); the setting is a single
 * on/off preference (use Switch); the label is a read-only marker (use Tag).
 * Options: count, pressed / defaultPressed, disabled.
 * Wraps Base UI Toggle, which owns aria-pressed, focus and keyboard.
 */
export function FilterChip({
  label,
  count,
  pressed,
  defaultPressed = false,
  onPressedChange,
  disabled = false,
}: FilterChipProps) {
  return (
    <Toggle
      className={styles.chip}
      disabled={disabled}
      {...(pressed !== undefined ? { pressed } : { defaultPressed })}
      onPressedChange={onPressedChange ? (next) => onPressedChange(next) : undefined}
    >
      <span>{label}</span>
      {count !== undefined ? <span className={styles.count}>{count}</span> : null}
    </Toggle>
  );
}
