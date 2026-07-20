/**
 * Skeleton - Design System primitive (Phase 0.5 / Phase 4.2 loading states).
 *
 * Props:
 * | Prop     | Type   | Default | Description                  |
 * |----------|--------|---------|-------------------------------|
 * | width    | string | '100%'  | CSS width value               |
 * | height   | string | '1rem'  | CSS height value              |
 * | rounded  | string | 'md'    | Tailwind rounded-* suffix     |
 */
import { cn } from '@/lib/utils';

export interface SkeletonProps {
  width?: string;
  height?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'full';
  className?: string;
}

export function Skeleton({ width = '100%', height = '1rem', rounded = 'md', className }: SkeletonProps) {
  return (
    <div
      className={cn('animate-pulse bg-gray-200', `rounded-${rounded}`, className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 space-y-3">
      <Skeleton height="1.25rem" width="60%" />
      <Skeleton height="0.875rem" width="40%" />
      <Skeleton height="0.875rem" width="80%" />
    </div>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}
