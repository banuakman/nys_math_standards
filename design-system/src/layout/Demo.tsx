import type { ReactNode } from 'react';
import styles from './Demo.module.css';

/** Storybook only: a bordered box that makes layout gaps visible. Not exported. */
export function DemoBox({ children }: { children: ReactNode }) {
  return <div className={styles.box}>{children}</div>;
}
