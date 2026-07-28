/**
 * Model 1 — Estimated 1RM trajectories (Feature 4).
 *
 * e1RM is a *load* metric, so it is unaffected by how much total work a
 * session contained: three sets or eight, a 100kg x 5 still estimates the
 * same max. That makes it comparable session to session in a way volume
 * never is, which is why the anchor compounds are plotted individually here.
 */
'use client';

import { Card, CardHeader, CardTitle, EmptyState } from '@/components/ui';
import { MultiSeriesChart, seriesColor } from '@/components/charts';
import { E1RM_MAX_REPS } from '@/lib/progressAnalytics';
import type { E1rmSeries } from '@/types';
import { alignSeries, changeToneClass, formatChangePercent, formatNumber } from './format';

export interface AnchorLiftTrendsProps {
  anchorLifts: E1rmSeries[];
  /** How many exercises have any e1RM-valid history, used for the empty copy. */
  trackedExerciseCount: number;
}

export function AnchorLiftTrends({ anchorLifts, trackedExerciseCount }: AnchorLiftTrendsProps) {
  const { labels, series } = alignSeries(
    anchorLifts.map((lift, index) => ({
      key: lift.exerciseId,
      label: lift.exerciseName,
      color: seriesColor(index),
      points: lift.points
    })),
    (point) => point.date,
    (point) => point.e1rmKg
  );

  const excludedTotal = anchorLifts.reduce((total, lift) => total + lift.excludedSetCount, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Estimated 1RM by lift</CardTitle>
      </CardHeader>

      <p className="mb-4 text-sm text-gray-500">
        Epley estimate from your best set each day. Because it measures load rather than total work,
        it tracks strength even when session length varies.
      </p>

      {anchorLifts.length === 0 ? (
        <EmptyState
          title="No anchor lifts yet"
          description={
            trackedExerciseCount > 0
              ? 'Perform the same exercise on at least two separate days to plot a trajectory.'
              : `Log sets of ${E1RM_MAX_REPS} reps or fewer to start estimating your 1RM.`
          }
        />
      ) : (
        <>
          <MultiSeriesChart labels={labels} series={series} unitLabel="kg (estimated 1RM)" />

          <ul className="mt-4 divide-y divide-gray-100">
            {anchorLifts.map((lift, index) => (
              <li key={lift.exerciseId} className="flex items-center justify-between gap-3 py-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: seriesColor(index) }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900">{lift.exerciseName}</p>
                    <p className="text-xs text-gray-500">
                      {formatNumber(lift.baselineE1rmKg)} → {formatNumber(lift.currentE1rmKg)} kg ·{' '}
                      {lift.sessionCount} sessions
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className={`text-sm font-semibold ${changeToneClass(lift.changePercent)}`}>
                    {formatChangePercent(lift.changePercent)}
                  </p>
                  <p className="text-xs text-gray-400">peak {formatNumber(lift.peakE1rmKg)} kg</p>
                </div>
              </li>
            ))}
          </ul>

          {excludedTotal > 0 && (
            <p className="mt-3 text-xs text-gray-400">
              {excludedTotal} {excludedTotal === 1 ? 'set was' : 'sets were'} excluded — above{' '}
              {E1RM_MAX_REPS} reps the Epley estimate becomes unreliable.
            </p>
          )}
        </>
      )}
    </Card>
  );
}
