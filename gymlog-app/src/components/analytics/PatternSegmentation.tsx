/**
 * Model 3 — Categorical segmentation (Feature 4).
 *
 * Push / Pull / Legs volume is reported side by side and never summed. The
 * tiles answer "how is my Push trending?" without a leg day moving the
 * number, which is exactly the distortion a single total-volume line causes.
 */
'use client';

import { Card, CardHeader, CardTitle, EmptyState } from '@/components/ui';
import { MultiSeriesChart, PATTERN_COLORS } from '@/components/charts';
import { PATTERN_LABELS, PRIMARY_PATTERNS, type MovementPattern } from '@/lib/planner';
import type { PatternSummary, PatternWeekPoint } from '@/types';
import { changeToneClass, formatChangePercent, formatNumber, formatShortDate, formatVolume } from './format';

export interface PatternSegmentationProps {
  summaries: PatternSummary[];
  weeks: PatternWeekPoint[];
}

/** Core/other only earn a tile once the user has actually logged that work. */
function visibleSummaries(summaries: PatternSummary[]): PatternSummary[] {
  return summaries.filter(
    (summary) => PRIMARY_PATTERNS.includes(summary.pattern) || summary.setCount > 0
  );
}

export function PatternSegmentation({ summaries, weeks }: PatternSegmentationProps) {
  const shown = visibleSummaries(summaries);
  const hasVolume = shown.some((summary) => summary.volumeKg > 0);

  const patterns: MovementPattern[] = shown.map((summary) => summary.pattern);

  const series = patterns
    .map((pattern) => ({
      key: pattern,
      label: PATTERN_LABELS[pattern],
      color: PATTERN_COLORS[pattern],
      values: weeks.map((week) => {
        const value = week.volumeKgByPattern[pattern];
        // A pattern untrained that week is a gap, not a zero.
        return value > 0 ? value : null;
      })
    }))
    .filter((entry) => entry.values.some((value) => value !== null));

  return (
    <Card>
      <CardHeader>
        <CardTitle>By movement pattern</CardTitle>
      </CardHeader>

      <p className="mb-4 text-sm text-gray-500">
        Push, pull and legs tracked separately — a heavy leg day can&apos;t inflate your upper-body trend.
      </p>

      {!hasVolume ? (
        <EmptyState
          title="No completed sets yet"
          description="Log a workout to see how your volume splits across movement patterns."
        />
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {shown.map((summary) => (
              <div key={summary.pattern} className="rounded-lg border border-gray-200 p-3">
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: PATTERN_COLORS[summary.pattern] }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    {PATTERN_LABELS[summary.pattern]}
                  </span>
                </div>

                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {formatVolume(summary.volumeKg)}
                </p>

                <p className="text-xs text-gray-500">
                  {summary.setCount} {summary.setCount === 1 ? 'set' : 'sets'} ·{' '}
                  {formatNumber(summary.sharePercent)}% of volume
                </p>

                <p className={`mt-1 text-xs font-medium ${changeToneClass(summary.changePercent)}`}>
                  {formatChangePercent(summary.changePercent)}
                  <span className="font-normal text-gray-400"> since first week</span>
                </p>
              </div>
            ))}
          </div>

          <MultiSeriesChart
            labels={weeks.map((week) => formatShortDate(week.weekStart))}
            series={series}
            unitLabel="kg of weekly volume"
            emptyTitle="Not enough weekly data"
            emptyDescription="Log sessions across a couple of weeks to see the split trend."
          />
        </>
      )}
    </Card>
  );
}
