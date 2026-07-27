/**
 * ExerciseInfoButton — Feature 3: the "Info / Details" trigger that lives on
 * every exercise card.
 *
 * Two usages:
 *   - Callers that already have the catalog row (exercise library, picker)
 *     pass `meta` and the modal opens with zero latency.
 *   - Callers that only know the exercise id (active-workout cards, whose
 *     draft state stores just id + name) omit `meta`; the metadata is fetched
 *     lazily on first open and then cached for the lifetime of the component.
 */
'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { ExerciseDetailResponse } from '@/types';
import { ExerciseInfoModal, type ExerciseInfoMeta } from './ExerciseInfoModal';

export interface ExerciseInfoButtonProps {
  name: string;
  /** Required when `meta` is omitted — used to fetch the catalog row on open. */
  exerciseId?: string;
  meta?: ExerciseInfoMeta;
  label?: string;
  className?: string;
}

export function ExerciseInfoButton({
  name,
  exerciseId,
  meta,
  label = 'Info',
  className
}: ExerciseInfoButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [fetchedMeta, setFetchedMeta] = useState<ExerciseInfoMeta | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resolvedMeta = meta ?? fetchedMeta;

  function handleOpen(event: React.MouseEvent) {
    // Cards are often wrapped in a Link — don't navigate when opening details.
    event.preventDefault();
    event.stopPropagation();
    setIsOpen(true);

    if (resolvedMeta || !exerciseId) return;

    api
      .get<ExerciseDetailResponse>(`/api/exercises/${exerciseId}`)
      .then((response) => {
        setFetchedMeta({
          muscleGroup: response.exercise.muscleGroup,
          equipment: response.exercise.equipment,
          category: response.exercise.category,
          description: response.exercise.description
        });
        setError(null);
      })
      .catch(() => setError('Could not load exercise details. Please try again.'));
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label={`Form details for ${name}`}
        className={
          className ??
          'inline-flex shrink-0 items-center gap-1 rounded-md border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500'
        }
      >
        <span aria-hidden="true" className="font-serif italic">
          i
        </span>
        {label}
      </button>

      <ExerciseInfoModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        name={name}
        meta={resolvedMeta}
        errorMessage={error}
      />
    </>
  );
}
