import type { CSSProperties } from 'react';
import type { SpaceGap } from '../../generated/tokens';

/** Internal: the inline style that points a layout's gap at a space-gap token. */
export function gapStyle(gap: SpaceGap): CSSProperties {
  return { ['--layout-gap' as string]: `var(--qb-space-gap-${gap})` };
}
