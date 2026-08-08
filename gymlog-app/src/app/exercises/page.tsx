/**
 * Exercise Library list page (Task 1.2). Client component so search/filter
 * feel instant; data fetched from `/api/exercises` with debounced search.
 */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Shell } from '@/components/layout';
import { Input, Select, Card, EmptyState, SkeletonList, ErrorState } from '@/components/ui';
import { ExerciseInfoButton, ExerciseImage } from '@/components/exercises';
import { useDebouncedValue } from '@/hooks';
import { api, ApiError } from '@/lib/api';
import { MUSCLE_GROUPS, type Exercise, type ExerciseListResponse, type MuscleGroup } from '@/types';

const MUSCLE_GROUP_OPTIONS = [
  { value: '', label: 'All muscle groups' },
  ...MUSCLE_GROUPS.map((group) => ({ value: group, label: group.replace('_', ' ') }))
];

export default function ExercisesPage() {
  const [search, setSearch] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup | ''>('');
  const [exercises, setExercises] = useState<Exercise[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    let isCancelled = false;
    setIsLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (muscleGroup) params.set('muscleGroup', muscleGroup);

    api
      .get<ExerciseListResponse>(`/api/exercises?${params.toString()}`)
      .then((response) => {
        if (!isCancelled) setExercises(response.exercises);
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err instanceof ApiError ? err.message : 'Failed to load exercises.');
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [debouncedSearch, muscleGroup]);

  return (
    <Shell>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Exercise Library</h1>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          placeholder="Search exercises..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search exercises"
        />
        <Select
          options={MUSCLE_GROUP_OPTIONS}
          value={muscleGroup}
          onChange={(e) => setMuscleGroup(e.target.value as MuscleGroup | '')}
          aria-label="Filter by muscle group"
        />
      </div>

      {isLoading && <SkeletonList count={6} />}

      {!isLoading && error && (
        <ErrorState description={error} />
      )}

      {!isLoading && !error && exercises && exercises.length === 0 && (
        <EmptyState
          title="No exercises found"
          description="Try a different search term or muscle group filter."
        />
      )}

      {!isLoading && !error && exercises && exercises.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {exercises.map((exercise) => (
            <Link key={exercise.id} href={`/exercises/${exercise.id}`}>
              <Card interactive>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <ExerciseImage
                      imageUrl={exercise.imageUrl}
                      muscleGroup={exercise.muscleGroup}
                      alt={exercise.name}
                      className="w-12 h-12 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0 overflow-hidden"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900">{exercise.name}</p>
                      <p className="mt-1 text-sm capitalize text-gray-500">
                        {exercise.muscleGroup.replace('_', ' ')} &middot; {exercise.equipment}
                      </p>
                    </div>
                  </div>
                  <ExerciseInfoButton
                    name={exercise.name}
                    meta={{
                      muscleGroup: exercise.muscleGroup,
                      equipment: exercise.equipment,
                      category: exercise.category,
                      description: exercise.description,
                      imageUrl: exercise.imageUrl
                    }}
                  />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </Shell>
  );
}
