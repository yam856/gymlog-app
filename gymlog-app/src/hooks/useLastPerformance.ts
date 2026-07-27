/**
 * useLastPerformance — Feature 2: Weight & Rep Memory.
 *
 * Lazily loads "what did I do last time" for each exercise currently in the
 * active workout and memoizes it per exercise id for the lifetime of the
 * page, so adding a set never re-fetches. Failures resolve to `null` (no
 * history) rather than blocking the logging flow.
 */
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import type { LastPerformance, LastPerformanceResponse } from '@/types';

export function useLastPerformance(exerciseIds: string[]) {
  const [byExerciseId, setByExerciseId] = useState<Record<string, LastPerformance | null>>({});
  const requested = useRef<Set<string>>(new Set());

  // Stable dependency: the hook should refetch only when the id set changes.
  const key = exerciseIds.slice().sort().join(',');

  /** Seed the cache from data we already have (e.g. the suggestion payload). */
  const prime = useCallback((exerciseId: string, lastPerformance: LastPerformance | null) => {
    requested.current.add(exerciseId);
    setByExerciseId((prev) => ({ ...prev, [exerciseId]: lastPerformance }));
  }, []);

  useEffect(() => {
    let isCancelled = false;

    for (const exerciseId of exerciseIds) {
      if (requested.current.has(exerciseId)) continue;
      requested.current.add(exerciseId);

      api
        .get<LastPerformanceResponse>(`/api/exercises/${exerciseId}/last-performance`)
        .then((response) => {
          if (!isCancelled) {
            setByExerciseId((prev) => ({ ...prev, [exerciseId]: response.lastPerformance }));
          }
        })
        .catch(() => {
          if (!isCancelled) {
            setByExerciseId((prev) => ({ ...prev, [exerciseId]: null }));
          }
        });
    }

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { byExerciseId, prime };
}
