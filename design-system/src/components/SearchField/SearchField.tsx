import { Field } from '@base-ui/react/field';
import { Input } from '@base-ui/react/input';
import styles from './SearchField.module.css';

export type LabelVisibility = 'visible' | 'hidden';

export interface SearchFieldProps {
  /** The field's label, such as "Search standards". Always required, even when hidden. */
  label: string;
  /**
   * hidden keeps the label for screen readers only. Use it only when a visible
   * heading already names the field.
   * @default 'visible'
   */
  labelVisibility?: LabelVisibility;
  /** The form field name, so the search works as a plain GET form without JavaScript. @default 'q' */
  name?: string;
  /** Example text inside the empty field, such as "7.EE.4". Never a substitute for the label. @default '' */
  placeholder?: string;
  /** Help text under the field. @default undefined */
  description?: string;
  /** An error message. When set, the field is marked invalid and the message is shown. @default undefined */
  error?: string;
  /** Initial value for an uncontrolled field. @default '' */
  defaultValue?: string;
  /** Current value for a controlled field. @default undefined */
  value?: string;
  /** Called with the new value as the user types. */
  onValueChange?: (value: string) => void;
  /** @default false */
  disabled?: boolean;
}

/**
 * SearchField: a labelled text input for searching.
 *
 * Use when: the user types to find standards or questions.
 * Don't use when: the user picks from a short fixed list (use FilterChip); the
 * input is not a search.
 * Options: labelVisibility (visible | hidden), description, error, disabled.
 *
 * Notes: Wraps Base UI Field and Input, which own the label, description and error wiring.
 */
export function SearchField({
  label,
  labelVisibility = 'visible',
  name = 'q',
  placeholder = '',
  description,
  error,
  defaultValue,
  value,
  onValueChange,
  disabled = false,
}: SearchFieldProps) {
  const invalid = Boolean(error);
  return (
    <Field.Root className={styles.field} name={name} disabled={disabled} invalid={invalid}>
      <Field.Label className={labelVisibility === 'hidden' ? styles.hiddenLabel : styles.label}>
        {label}
      </Field.Label>
      <Input
        className={styles.input}
        type="search"
        placeholder={placeholder || undefined}
        {...(value !== undefined ? { value } : { defaultValue: defaultValue ?? '' })}
        onValueChange={onValueChange ? (next) => onValueChange(String(next)) : undefined}
      />
      {description ? <Field.Description className={styles.description}>{description}</Field.Description> : null}
      {error ? (
        <Field.Error className={styles.error} match>
          {error}
        </Field.Error>
      ) : null}
    </Field.Root>
  );
}
