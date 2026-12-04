import { Select as BaseSelect } from '@base-ui/react/select';
import { tokenValues } from '../../../generated/tokens';
import styles from './Select.module.css';

/** The gap between the trigger and the list, from the space-gap-xs token. */
const SIDE_OFFSET = Number.parseFloat(tokenValues['space-gap-xs']);

export interface SelectOption {
  /** The value submitted and passed to onValueChange, such as "2019". */
  value: string;
  /** The text shown, such as "2019". */
  label: string;
}

export interface SelectProps {
  /** The field's visible label, such as "From year". */
  label: string;
  /** The choices, in display order. */
  options: SelectOption[];
  /** The chosen value, for a controlled select. @default undefined */
  value?: string;
  /** The value chosen at first, for an uncontrolled select. @default undefined */
  defaultValue?: string;
  /** Called with the new value when the user picks an option. */
  onValueChange?: (value: string) => void;
  /** The form field name, for a hidden input submitted with a form. @default undefined */
  name?: string;
  /** @default false */
  disabled?: boolean;
}

/**
 * Select: a labelled control for picking one value from a fixed list.
 *
 * Use when: the user picks exactly one value from an ordered list too long for chips, such as
 * the first and last year of a year range.
 * Don't use when: several values can be on at once, or the list is short enough to show
 * (use FilterChip); the setting is on or off (use Switch); the user types to find (use SearchField).
 * Options: value / defaultValue, name, disabled.
 *
 * Notes: Wraps Base UI Select, which owns the listbox role, keyboard navigation, typeahead,
 * focus return and the hidden form input. The popup opens below the trigger.
 */
export function Select({ label, options, value, defaultValue, onValueChange, name, disabled = false }: SelectProps) {
  return (
    <BaseSelect.Root
      items={options}
      name={name}
      disabled={disabled}
      modal={false}
      {...(value !== undefined ? { value } : { defaultValue: defaultValue ?? null })}
      onValueChange={onValueChange ? (next) => onValueChange(next == null ? '' : String(next)) : undefined}
    >
      <div className={styles.field}>
        <BaseSelect.Label className={styles.label}>{label}</BaseSelect.Label>
        <BaseSelect.Trigger className={styles.trigger}>
          <BaseSelect.Value className={styles.value} />
          <BaseSelect.Icon className={styles.icon} aria-hidden="true">
            ▾
          </BaseSelect.Icon>
        </BaseSelect.Trigger>
      </div>
      <BaseSelect.Portal>
        <BaseSelect.Positioner className={styles.positioner} alignItemWithTrigger={false} sideOffset={SIDE_OFFSET}>
          <BaseSelect.Popup className={styles.popup}>
            <BaseSelect.List className={styles.list}>
              {options.map((option) => (
                <BaseSelect.Item key={option.value} value={option.value} className={styles.item}>
                  <BaseSelect.ItemIndicator className={styles.indicator} aria-hidden="true">
                    ✓
                  </BaseSelect.ItemIndicator>
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}
