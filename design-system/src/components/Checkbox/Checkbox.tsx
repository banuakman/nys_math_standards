import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import styles from './Checkbox.module.css';

export interface CheckboxProps {
  /** What ticking the box does, such as "Add 2019 question 14 to the study sheet". */
  label: string;
  /** Whether it is ticked, for a controlled checkbox. @default undefined */
  checked?: boolean;
  /** Whether it starts ticked, for an uncontrolled checkbox. @default false */
  defaultChecked?: boolean;
  /** Called with the new state when the user ticks or clears it. */
  onCheckedChange?: (checked: boolean) => void;
  /** The form field name, so the value is submitted with a form. @default undefined */
  name?: string;
  /** The value submitted when ticked. @default undefined */
  value?: string;
  /** @default false */
  disabled?: boolean;
}

/**
 * Checkbox: one item the user picks or leaves out of a set.
 *
 * Use when: the user picks some items from a list to act on later, such as the questions
 * that go on a study sheet; or ticks one option in a form that is submitted.
 * Don't use when: the change is a view preference that takes effect at once (use Switch);
 * the user narrows a list by a value (use FilterChip); the user picks one value of several
 * (use Select).
 * Options: checked / defaultChecked, name, value, disabled.
 *
 * Notes: Wraps Base UI Checkbox, which owns role="checkbox", aria-checked, focus, Space to
 * toggle and the hidden form input. The visible label is the accessible name. Ticked uses
 * the accent fill (selection) with the ✓ character, since there are no icons. The box is
 * one em of the body text; the label row is at least size-target-min tall.
 */
export function Checkbox({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  name,
  value,
  disabled = false,
}: CheckboxProps) {
  return (
    <label className={styles.label} data-disabled={disabled || undefined}>
      <BaseCheckbox.Root
        className={styles.box}
        name={name}
        value={value}
        disabled={disabled}
        {...(checked !== undefined ? { checked } : { defaultChecked })}
        onCheckedChange={onCheckedChange ? (next) => onCheckedChange(next) : undefined}
      >
        <BaseCheckbox.Indicator className={styles.mark}>✓</BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      {label}
    </label>
  );
}
