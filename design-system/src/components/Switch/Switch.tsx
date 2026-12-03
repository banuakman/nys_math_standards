import { Switch as BaseSwitch } from '@base-ui/react/switch';
import styles from './Switch.module.css';

export interface SwitchProps {
  /** What the switch turns on, such as "Show secondary matches". */
  label: string;
  /** Whether it is on, for a controlled switch. @default undefined */
  checked?: boolean;
  /** Whether it starts on, for an uncontrolled switch. @default false */
  defaultChecked?: boolean;
  /** Called with the new state when the user flips it. */
  onCheckedChange?: (checked: boolean) => void;
  /** The form field name, so the value is submitted with a form. @default undefined */
  name?: string;
  /** @default false */
  disabled?: boolean;
}

/**
 * Switch: a single setting that takes effect at once.
 *
 * Use when: the user turns one view preference on or off, such as "Show secondary matches".
 * Don't use when: the user narrows a list by one of several values (use FilterChip);
 * the change needs a submit step (use a checkbox in a form, not yet in this system).
 * Options: checked / defaultChecked, name, disabled.
 *
 * Notes: Wraps Base UI Switch, which owns role="switch", aria-checked, focus and keyboard.
 */
export function Switch({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  name,
  disabled = false,
}: SwitchProps) {
  return (
    <label className={styles.label} data-disabled={disabled || undefined}>
      <BaseSwitch.Root
        className={styles.track}
        name={name}
        disabled={disabled}
        {...(checked !== undefined ? { checked } : { defaultChecked })}
        onCheckedChange={onCheckedChange ? (next) => onCheckedChange(next) : undefined}
      >
        <BaseSwitch.Thumb className={styles.thumb} />
      </BaseSwitch.Root>
      {label}
    </label>
  );
}
