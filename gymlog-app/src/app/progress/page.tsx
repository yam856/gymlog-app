/**
 * Progress Analytics page — Feature 4.
 *
 * Replaces the single total-volume line (which mostly tracked *which split
 * day* fell in the window) with three views that each sidestep that
 * distortion: per-lift estimated 1RM, baseline-relative progression, and
 * push/pull/legs segmentation.
 */
'use client';

import { useCallback, useEffect, useState } from 'react';
import { Shell } from '@/components/layout';
import { ErrorState, SkeletonList } from '@/components/ui';
import { AnchorLiftTrends, PatternSegmentation, RelativeProgression } from '@/components/analytics';
import { api } from '@/lib/api';
import type { ProgressAnalyticsResponse } from '@/types';

const WINDOW_OPTIONS = [
  { weeks: 8, label: '8 weeks' },
  { weeks: 12, label: '12 weeks' },
  { weeks: 26, label: '6 months' },
  { weeks: 52, label: '1 year' }
];

const DEFAULT_WEEKS = 12;

export default function ProgressAnalyticsPage() {
  const [weeks, setWeeks] = useState(DEFAULT_WEEKS);
  const [data, setData] = useState<ProgressAnalyticsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    let cancelled = false;
    setError(null);

    api
      .get<ProgressAnalyticsResponse>(`/api/analytics/progress?weeks=${weeks}`)
      .then((response) => {
        if (!cancelled) setData(response);
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : 'Could not load your analytics.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [weeks]);

  useEffect(load, [load]);

  return (
    <Shell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Progress</h1>
          <p className="text-sm text-gray-500">
            {data ? `${data.totalCompletedSets} completed sets analyzed` : 'Statistical view of your training'}
          </p>
        </div>

        <div
          className="inline-flex rounded-lg border border-gray-200 p-0.5"
          role="group"
          aria-label="Time window"
        >
          {WINDOW_OPTIONS.map((option) => (
            <button
              key={option.weeks}
              type="button"
              onClick={() => setWeeks(option.weeks)}
              aria-pressed={weeks === option.weeks}
              className={`rounded-md px-2.5 py-1 text-sm font-medium transition-colors ${
                weeks === option.weeks
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {error && <ErrorState description={error} />}

      {!error && data === null && <SkeletonList count={3} />}

      {!error && data !== null && (
        <div className="space-y-4">
          <PatternSegmentation summaries={data.patternSummaries} weeks={data.patternWeeks} />
          <AnchorLiftTrends
            anchorLifts={data.anchorLifts}
            trackedExerciseCount={data.trackedExerciseCount}
          />
          <RelativeProgression muscleGroups={data.muscleGroups} />
        </div>
      )}
    </Shell>
  );
}
