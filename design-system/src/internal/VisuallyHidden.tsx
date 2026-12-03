import type { ReactNode } from 'react';
import styles from './VisuallyHidden.module.css';

/** Internal: text that screen readers announce but that is not shown. Not exported. */
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className={styles.visuallyHidden}>{children}</span>;
}
