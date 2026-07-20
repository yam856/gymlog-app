/**
 * ProgressChart - lightweight, dependency-free SVG line chart for
 * weight/volume-over-time (Task 3.3). We intentionally avoid pulling in a
 * heavy charting library for the MVP; this renders a simple responsive
 * polyline with axis labels, sufficient for the acceptance criteria.
 *
 * Handles the "no data yet" empty state explicitly.
 */
'use client';

import { EmptyState } from '@/components/ui';

export interface ProgressChartPoint {
  date: string;
  value: number;
}

export interface ProgressChartProps {
  points: ProgressChartPoint[];
  label: string;
  unitLabel?: string;
}

const CHART_HEIGHT = 200;
const CHART_WIDTH = 600;
const PADDING = 24;

export function ProgressChart({ points, label, unitLabel = '' }: ProgressChartProps) {
  if (points.length === 0) {
    return (
      <EmptyState
        title="No data yet"
        description={`Log this exercise to start tracking your ${label.toLowerCase()}.`}
      />
    );
  }

  const values = points.map((p) => p.value);
  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const range = maxValue - minValue || 1;

  const coordinates = points.map((point, index) => {
    const x =
      points.length === 1
        ? CHART_WIDTH / 2
        : PADDING + (index / (points.length - 1)) * (CHART_WIDTH - PADDING * 2);
    const y =
      CHART_HEIGHT -
      PADDING -
      ((point.value - minValue) / range) * (CHART_HEIGHT - PADDING * 2);
    return { x, y, ...point };
  });

  const polylinePoints = coordinates.map((c) => `${c.x},${c.y}`).join(' ');

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-gray-700">
        {label} {unitLabel && `(${unitLabel})`}
      </p>
      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="w-full"
        role="img"
        aria-label={`${label} chart over time`}
      >
        <line
          x1={PADDING}
          y1={CHART_HEIGHT - PADDING}
          x2={CHART_WIDTH - PADDING}
          y2={CHART_HEIGHT - PADDING}
          stroke="#e5e7eb"
        />
        <polyline points={polylinePoints} fill="none" stroke="#166df0" strokeWidth={2} />
        {coordinates.map((c) => (
          <circle key={c.date} cx={c.x} cy={c.y} r={3} fill="#166df0" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-gray-400">
        <span>{points[0]?.date}</span>
        <span>{points[points.length - 1]?.date}</span>
      </div>
    </div>
  );
}
