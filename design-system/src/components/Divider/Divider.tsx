import { Separator } from '@base-ui/react/separator';
import styles from './Divider.module.css';

/**
 * Divider: a thin horizontal line between page regions.
 *
 * Use when: two page-level regions need a visible boundary, such as under the page header
 * and above the page footer.
 * Don't use when: separating items in a list or rows in a table (use Stack gap or DataTable);
 * grouping related content (use spacing); the line would be vertical (not supported).
 * Options: none. It is always horizontal, full width, and uses the decorative border colour.
 *
 * Notes: Wraps Base UI Separator (role="separator", horizontal). The line uses
 * color-border-default, a decorative border, so it is not in the contrast list.
 */
export function Divider() {
  return <Separator orientation="horizontal" className={styles.divider} />;
}
