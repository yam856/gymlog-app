/**
 * Presentation helpers shared by the Feature 4 analytics views.
 *
 * The computation layer (`@/lib/progressAnalytics`) deliberately emits raw
 * numbers and ISO dates; everything about how those read on screen lives
 * here so the pure functions stay display-agnostic and easy to test.
 */
import type { MuscleGroup } from '@/types';

export const MUSCLE_GROUP_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  legs: 'Legs',
  glutes: 'Glutes',
  core: 'Core',
  cardio: 'Cardio',
  full_body: 'Full Body'
};

/** "2026-07-21" -> "21 Jul". Parsed as UTC so the label never shifts a day. */
export function formatShortDate(isoDay: string): string {
  const date = new Date(`${isoDay}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDay;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** Round to at most one decimal, dropping a trailing ".0". */
export function formatNumber(value: number): string {
  return (Math.round(value * 10) / 10).toLocaleString(undefined, { maximumFractionDigits: 1 });
}

/** Volume figures get large fast — abbreviate past 10k so tiles stay readable. */
export function formatVolume(kg: number): string {
  if (kg >= 10_000) return `${formatNumber(kg / 1000)}k kg`;
  return `${formatNumber(kg)} kg`;
}

/** Signed percentage for change indicators, e.g. "+5.2%" / "-1.4%" / "0%". */
export function formatChangePercent(percent: number | null): string {
  if (percent === null || !Number.isFinite(percent)) return '—';
  const rounded = Math.round(percent * 10) / 10;
  if (rounded === 0) return '0%';
  return `${rounded > 0 ? '+' : ''}${formatNumber(rounded)}%`;
}

/** Tailwind text color matching the direction of a change value. */
export function changeToneClass(percent: number | null): string {
  if (percent === null || !Number.isFinite(percent) || Math.round(percent * 10) === 0) {
    return 'text-gray-500';
  }
  return percent > 0 ? 'text-green-600' : 'text-red-600';
}

/**
 * Align several irregular series onto one shared x-axis.
 *
 * Each series carries its own sparse (x, y) pairs — an exercise trained on
 * different days than another, a muscle group with a missing week. We take
 * the sorted union of every x value as the axis and emit `null` wherever a
 * series has no observation, which `MultiSeriesChart` renders as a gap
 * rather than a drop to zero.
 */
export function alignSeries<T>(
  entries: Array<{ key: string; label: string; color: string; points: T[] }>,
  getX: (point: T) => string,
  getY: (point: T) => number | null
): { labels: string[]; series: Array<{ key: string; label: string; color: string; values: Array<number | null> }> } {
  const axis = Array.from(
    new Set(entries.flatMap((entry) => entry.points.map(getX)))
  ).sort((a, b) => a.localeCompare(b));

  const series = entries.map((entry) => {
    const byX = new Map<string, number | null>();
    for (const point of entry.points) byX.set(getX(point), getY(point));

    return {
      key: entry.key,
      label: entry.label,
      color: entry.color,
      values: axis.map((x) => byX.get(x) ?? null)
    };
  });

  return { labels: axis.map(formatShortDate), series };
}
