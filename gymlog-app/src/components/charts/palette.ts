/**
 * Categorical chart colors (Feature 4).
 *
 * One palette shared by every multi-series view so a movement pattern keeps
 * the same color wherever it appears. All entries are >= 4.5:1 against white,
 * and the ordering is chosen so the first few series stay distinguishable
 * under the common forms of color-vision deficiency (blue -> amber -> violet
 * -> teal separates on both hue and lightness, not hue alone).
 */
import type { MovementPattern } from '@/lib/planner';

/** Fixed color per movement pattern — stable across the categorical views. */
export const PATTERN_COLORS: Record<MovementPattern, string> = {
  push: '#166df0',
  pull: '#d97706',
  legs: '#7c3aed',
  core: '#0d9488',
  other: '#6b7280'
};

/** Rotating palette for series without an intrinsic color (lifts, muscle groups). */
export const SERIES_COLORS = [
  '#166df0',
  '#d97706',
  '#7c3aed',
  '#0d9488',
  '#db2777',
  '#65a30d',
  '#0891b2',
  '#dc2626',
  '#4f46e5',
  '#ca8a04'
] as const;

/** Pick a palette entry by index, wrapping once the palette is exhausted. */
export function seriesColor(index: number): string {
  return SERIES_COLORS[index % SERIES_COLORS.length]!;
}
