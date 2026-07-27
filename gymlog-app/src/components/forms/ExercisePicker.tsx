/**
 * ExercisePicker - modal search UI for adding an exercise to the active
 * workout (Task 2.2). Reuses the `/api/exercises` endpoint and the base
 * `Modal`/`Input` design system primitives.
 */
'use client';

import { useEffect, useState } from 'react';
import { Modal, Input, Card, SkeletonList, EmptyState } from '@/components/ui';
import { ExerciseInfoButton } from '@/components/exercises';
import { useDebouncedValue } from '@/hooks';
import { api } from '@/lib/api';
import type { Exercise, ExerciseListResponse } from '@/types';

export interface ExercisePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (exercise: Exercise) => void;
}

export function ExercisePicker({ isOpen, onClose, onSelect }: ExercisePickerProps) {
  const [search, setSearch] = useState('');
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);

    const params = new URLSearchParams();
    if (debouncedSearch) params.set('search', debouncedSearch);

    api
      .get<ExerciseListResponse>(`/api/exercises?${params.toString()}`)
      .then((response) => setExercises(response.exercises))
      .finally(() => setIsLoading(false));
  }, [isOpen, debouncedSearch]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Exercise">
      <Input
        placeholder="Search exercises..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        autoFocus
        aria-label="Search exercises to add"
      />

      <div className="mt-4 max-h-80 space-y-2 overflow-y-auto">
        {isLoading && <SkeletonList count={4} />}

        {!isLoading && exercises.length === 0 && (
          <EmptyState title="No exercises found" description="Try a different search term." />
        )}

        {!isLoading &&
          exercises.map((exercise) => (
            <Card
              key={exercise.id}
              interactive
              padding="sm"
              onClick={() => {
                onSelect(exercise);
                onClose();
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-gray-900">{exercise.name}</p>
                  <p className="truncate text-xs capitalize text-gray-500">
                    {exercise.muscleGroup.replace('_', ' ')} &middot; {exercise.equipment}
                  </p>
                </div>
                <ExerciseInfoButton
                  name={exercise.name}
                  label=""
                  meta={{
                    muscleGroup: exercise.muscleGroup,
                    equipment: exercise.equipment,
                    category: exercise.category,
                    description: exercise.description
                  }}
                />
              </div>
            </Card>
          ))}
      </div>
    </Modal>
  );
}
