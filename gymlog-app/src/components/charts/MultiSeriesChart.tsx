/**
 * MultiSeriesChart — dependency-free SVG line chart for several series that
 * share an x-axis (Feature 4).
 *
 * Used for the categorical (push/pull/legs) and relative-progression views,
 * where the whole point is that the lines stay *separate* rather than being
 * summed into one distorted total.
 *
 * Series may have gaps: a point whose x-label has no value is skipped, so a
 * pattern not trained in a given week does not plot as a drop to zero.
 */
'use client';

import { EmptyState } from '@/components/ui';

export interface ChartSeries {
  key: string;
  label: string;
  color: string;
  /** Values aligned to `labels` by index; null means "no data that period". */
  values: Array<number | null>;
}

export interface MultiSeriesChartProps {
  labels: string[];
  series: ChartSeries[];
  /** Text for the y-axis unit, e.g. "kg" or "% of baseline". */
  unitLabel?: string;
  /** Draw a dashed horizontal guide at this value (e.g. the 100% baseline). */
  referenceValue?: number;
  referenceLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

const WIDTH = 640;
const HEIGHT = 240;
const PADDING_X = 44;
const PADDING_Y = 20;

function formatTick(value: number): string {
  if (Math.abs(value) >= 1000) return `${Math.round(value / 100) / 10}k`;
  return String(Math.round(value));
}

export function MultiSeriesChart({
  labels,
  series,
  unitLabel = '',
  referenceValue,
  referenceLabel,
  emptyTitle = 'Not enough data yet',
  emptyDescription = 'Log a few more sessions to see this trend.'
}: MultiSeriesChartProps) {
  const allValues = series.flatMap((s) => s.values.filter((v): v is number => v !== null));

  if (labels.length === 0 || allValues.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const candidates = referenceValue !== undefined ? [...allValues, referenceValue] : allValues;
  const rawMax = Math.max(...candidates);
  const rawMin = Math.min(...candidates);
  // Pad the domain by 5% so lines never sit exactly on the frame.
  const span = rawMax - rawMin || Math.abs(rawMax) || 1;
  const maxValue = rawMax + span * 0.05;
  const minValue = Math.max(0, rawMin - span * 0.05);
  const range = maxValue - minValue || 1;

  const xFor = (index: number) =>
    labels.length === 1
      ? WIDTH / 2
      : PADDING_X + (index / (labels.length - 1)) * (WIDTH - PADDING_X - PADDING_Y);
  const yFor = (value: number) =>
    HEIGHT - PADDING_Y - ((value - minValue) / range) * (HEIGHT - PADDING_Y * 2);

  return (
    <div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full"
        role="img"
        aria-label={`Chart of ${series.map((s) => s.label).join(', ')} over ${labels.length} periods`}
      >
        {/* y-axis ticks */}
        {[0, 0.5, 1].map((fraction) => {
          const value = minValue + fraction * range;
          const y = yFor(value);
          return (
            <g key={fraction}>
              <line x1={PADDING_X} y1={y} x2={WIDTH - PADDING_Y} y2={y} stroke="#f3f4f6" />
              <text x={PADDING_X - 6} y={y + 3} textAnchor="end" className="fill-gray-400 text-[10px]">
                {formatTick(value)}
              </text>
            </g>
          );
        })}

        {referenceValue !== undefined && (
          <g>
            <line
              x1={PADDING_X}
              y1={yFor(referenceValue)}
              x2={WIDTH - PADDING_Y}
              y2={yFor(referenceValue)}
              stroke="#9ca3af"
              strokeDasharray="4 4"
            />
            {referenceLabel && (
              <text
                x={WIDTH - PADDING_Y}
                y={yFor(referenceValue) - 4}
                textAnchor="end"
                className="fill-gray-400 text-[10px]"
              >
                {referenceLabel}
              </text>
            )}
          </g>
        )}

        {series.map((entry) => {
          const points = entry.values
            .map((value, index) => (value === null ? null : { x: xFor(index), y: yFor(value) }))
            .filter((point): point is { x: number; y: number } => point !== null);

          if (points.length === 0) return null;

          return (
            <g key={entry.key}>
              {points.length > 1 && (
                <polyline
                  points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke={entry.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              )}
              {points.map((point) => (
                <circle key={`${point.x}-${point.y}`} cx={point.x} cy={point.y} r={2.5} fill={entry.color} />
              ))}
            </g>
          );
        })}
      </svg>

      <div className="mt-1 flex justify-between px-1 text-[10px] text-gray-400">
        <span>{labels[0]}</span>
        {labels.length > 1 && <span>{labels[labels.length - 1]}</span>}
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
        {series.map((entry) => (
          <span key={entry.key} className="inline-flex items-center gap-1.5 text-xs text-gray-600">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            {entry.label}
          </span>
        ))}
      </div>

      {unitLabel && <p className="mt-1 text-[10px] text-gray-400">Values in {unitLabel}</p>}
    </div>
  );
}
