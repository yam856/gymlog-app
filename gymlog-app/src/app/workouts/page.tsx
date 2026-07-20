/**
 * Workout History list page (Task 3.1). Paginated, most recent first.
 */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Shell } from '@/components/layout';
import { Card, Button, SkeletonList, EmptyState, ErrorState } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import type { WorkoutListResponse, WorkoutSummary } from '@/types';

const PAGE_SIZE = 10;

export default function WorkoutHistoryPage() {
  const [page, setPage] = useState(1);
  const [workouts, setWorkouts] = useState<WorkoutSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    api
      .get<WorkoutListResponse>(`/api/workouts?page=${page}&pageSize=${PAGE_SIZE}`)
      .then((response) => {
        if (!isCancelled) {
          setWorkouts(response.workouts);
          setTotal(response.total);
        }
      })
      .catch((err) => {
        if (!isCancelled) setError(err instanceof ApiError ? err.message : 'Failed to load workout history.');
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Shell>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Workout History</h1>
        <Link href="/workouts/new">
          <Button size="sm">Start Workout</Button>
        </Link>
      </div>

      {isLoading && <SkeletonList count={5} />}

      {!isLoading && error && <ErrorState description={error} />}

      {!isLoading && !error && workouts.length === 0 && (
        <EmptyState
          title="No workout history yet"
          description="Complete your first workout to see it here."
          action={
            <Link href="/workouts/new">
              <Button>Start Workout</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && workouts.length > 0 && (
        <>
          <div className="space-y-3">
            {workouts.map((workout) => (
              <Link key={workout.id} href={`/workouts/${workout.id}`}>
                <Card interactive className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{formatDate(workout.startedAt)}</p>
                    <p className="text-sm text-gray-500">
                      {workout.exerciseCount} exercises &middot; {Math.round(workout.totalVolume)} kg volume
                      {workout.durationMinutes !== null && ` \u00b7 ${workout.durationMinutes} min`}
                    </p>
                  </div>
                  <span className="text-brand-600" aria-hidden="true">
                    &rarr;
                  </span>
                </Card>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </Shell>
  );
}
