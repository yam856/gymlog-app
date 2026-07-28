/**
 * Model 2 — Relative progression per muscle group (Feature 4).
 *
 * Every group is indexed to its own first week (= 100), so a 5% gain on
 * biceps curls and a 5% gain on squats plot as the same rise. Absolute
 * kilograms are what made the old unified chart unreadable; removing the
 * units is the whole point of this view.
 */
'use client';

import { useMemo, useState } from 'react';
import { Card, CardHeader, CardTitle, EmptyState } from '@/components/ui';
import { MultiSeriesChart, seriesColor } from '@/components/charts';
import type { MuscleGroupProgression } from '@/types';
import {
  MUSCLE_GROUP_LABELS,
  alignSeries,
  changeToneClass,
  formatChangePercent,
  formatNumber
} from './format';

type Metric = 'volume' | 'strength';

const METRICS: Array<{ value: Metric; label: string; description: string }> = [
  {
    value: 'volume',
    label: 'Work',
    description: 'Weekly volume as a percentage of each muscle group’s first week.'
  },
  {
    value: 'strength',
    label: 'Strength',
    description: 'Best weekly estimated 1RM as a percentage of each muscle group’s first week.'
  }
];

/** Baseline = 100, so an index reads directly as "percent of where I started". */
const BASELINE_INDEX = 100;

export interface RelativeProgressionProps {
  muscleGroups: MuscleGroupProgression[];
}

export function RelativeProgression({ muscleGroups }: RelativeProgressionProps) {
  const [metric, setMetric] = useState<Metric>('volume');

  const { labels, series } = useMemo(
    () =>
      alignSeries(
        muscleGroups.map((group, index) => ({
          key: group.muscleGroup,
          label: MUSCLE_GROUP_LABELS[group.muscleGroup],
          color: seriesColor(index),
          points: group.points
        })),
        (point) => point.weekStart,
        (point) => (metric === 'volume' ? point.volumeIndex : point.strengthIndex)
      ),
    [muscleGroups, metric]
  );

  const activeMetric = METRICS.find((entry) => entry.value === metric)!;

  const latestFor = (group: MuscleGroupProgression) =>
    metric === 'volume' ? group.latestVolumeIndex : group.latestStrengthIndex;

  const ranked = useMemo(
    () =>
      muscleGroups
        .filter((group) => latestFor(group) !== null)
        .sort((a, b) => (latestFor(b) ?? 0) - (latestFor(a) ?? 0)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [muscleGroups, metric]
  );

  return (
    <Card>
      <CardHeader className="flex-wrap gap-2">
        <CardTitle>Relative progression</CardTitle>

        <div
          className="inline-flex rounded-lg border border-gray-200 p-0.5"
          role="group"
          aria-label="Progression metric"
        >
          {METRICS.map((entry) => (
            <button
              key={entry.value}
              type="button"
              onClick={() => setMetric(entry.value)}
              aria-pressed={metric === entry.value}
              className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${
                metric === entry.value ? 'bg-brand-50 text-brand-700' : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <p className="mb-4 text-sm text-gray-500">{activeMetric.description}</p>

      {muscleGroups.length === 0 ? (
        <EmptyState
          title="No baseline yet"
          description="Once you have logged a full week of training, each muscle group gets its own baseline to measure against."
        />
      ) : (
        <>
          <MultiSeriesChart
            labels={labels}
            series={series}
            unitLabel="% of baseline week"
            referenceValue={BASELINE_INDEX}
            referenceLabel="baseline"
            emptyTitle={
              metric === 'strength' ? 'No estimated 1RM data yet' : 'Not enough weekly data'
            }
            emptyDescription={
              metric === 'strength'
                ? 'Log sets in the 1–12 rep range so a weekly strength index can be estimated.'
                : 'Log sessions across a couple of weeks to compare against your baseline.'
            }
          />

          {ranked.length > 0 && (
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
              {ranked.map((group) => {
                const latest = latestFor(group)!;
                return (
                  <li key={group.muscleGroup} className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: seriesColor(muscleGroups.indexOf(group)) }}
                        aria-hidden="true"
                      />
                      <span className="truncate text-sm text-gray-700">
                        {MUSCLE_GROUP_LABELS[group.muscleGroup]}
                      </span>
                    </span>
                    <span
                      className={`shrink-0 text-sm font-medium ${changeToneClass(latest - BASELINE_INDEX)}`}
                      title={`${formatNumber(latest)}% of baseline`}
                    >
                      {formatChangePercent(latest - BASELINE_INDEX)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </Card>
  );
}
