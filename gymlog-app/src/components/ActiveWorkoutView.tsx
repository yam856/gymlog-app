'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  useWorkoutStore,
  DraftWorkout,
  DraftWorkoutExercise,
  DraftSet
} from '@/store/workoutStore';
import { Button, Card, Input, Modal } from '@/components/ui';
import { RestTimer } from '@/components/RestTimer';
import { ExerciseImage } from '@/components/exercises/ExerciseImage';

export interface ExerciseOption {
  id: string;
  name: string;
  category?: string;
  muscleGroup?: string;
  imageUrl?: string | null;
}

const DEFAULT_EXERCISES: ExerciseOption[] = [
  { id: 'ex_bench_press', name: 'Bench Press', muscleGroup: 'Chest', category: 'Barbell' },
  { id: 'ex_squat', name: 'Barbell Squat', muscleGroup: 'Legs', category: 'Barbell' },
  { id: 'ex_deadlift', name: 'Deadlift', muscleGroup: 'Back', category: 'Barbell' },
  { id: 'ex_overhead_press', name: 'Overhead Press', muscleGroup: 'Shoulders', category: 'Barbell' },
  { id: 'ex_barbell_row', name: 'Barbell Row', muscleGroup: 'Back', category: 'Barbell' },
  { id: 'ex_pull_ups', name: 'Pull Ups', muscleGroup: 'Back', category: 'Bodyweight' },
  { id: 'ex_bicep_curl', name: 'Bicep Curl', muscleGroup: 'Arms', category: 'Dumbbell' },
  { id: 'ex_tricep_extension', name: 'Tricep Extension', muscleGroup: 'Arms', category: 'Cable' },
  { id: 'ex_lateral_raise', name: 'Lateral Raise', muscleGroup: 'Shoulders', category: 'Dumbbell' },
  { id: 'ex_leg_press', name: 'Leg Press', muscleGroup: 'Legs', category: 'Machine' }
];

export interface ActiveWorkoutViewProps {
  workout?: DraftWorkout | null;
  workoutName?: string;
  isSuperSetMode?: boolean;
  onFinish?: () => Promise<void> | void;
  onDiscard?: () => void;
  onAddExercise?: (
    exerciseId: string,
    exerciseName: string,
    imageUrl?: string | null,
    muscleGroup?: string | null,
    superSetGroupId?: string | null,
    superSetStation?: string | null
  ) => Promise<void> | void;
  onRemoveExercise?: (workoutExerciseId: string) => void;
  onAddSet?: (workoutExerciseId: string) => void;
  onUpdateSet?: (workoutExerciseId: string, setId: string, patch: Partial<Omit<DraftSet, 'id'>>) => void;
  onLogSet?: (workoutExerciseId: string, setId: string) => void;
  onRemoveSet?: (workoutExerciseId: string, setId: string) => void;
  onStartWorkout?: () => void;
  isReadOnly?: boolean;
  availableExercises?: ExerciseOption[];
}

export const ActiveWorkoutView: React.FC<ActiveWorkoutViewProps> = ({
  workout: propWorkout,
  workoutName = 'Active Workout',
  isSuperSetMode = false,
  onFinish: propOnFinish,
  onDiscard: propOnDiscard,
  onAddExercise: propOnAddExercise,
  onRemoveExercise: propOnRemoveExercise,
  onAddSet: propOnAddSet,
  onUpdateSet: propOnUpdateSet,
  onLogSet: propOnLogSet,
  onRemoveSet: propOnRemoveSet,
  onStartWorkout: propOnStartWorkout,
  isReadOnly = false,
  availableExercises = DEFAULT_EXERCISES
}) => {
  const storeActiveWorkout = useWorkoutStore((s) => s.activeWorkout);
  const storeStartWorkout = useWorkoutStore((s) => s.startWorkout);
  const storeFinishWorkout = useWorkoutStore((s) => s.finishWorkout);
  const storeDiscardWorkout = useWorkoutStore((s) => s.discardWorkout);
  const storeAddExercise = useWorkoutStore((s) => s.addExercise);
  const storeRemoveExercise = useWorkoutStore((s) => s.removeExercise);
  const storeAddSet = useWorkoutStore((s) => s.addSet);
  const storeUpdateSet = useWorkoutStore((s) => s.updateSet);
  const storeRemoveSet = useWorkoutStore((s) => s.removeSet);
  const storeStartRestTimer = useWorkoutStore((s) => s.startRestTimer);

  const workout = propWorkout !== undefined ? propWorkout : storeActiveWorkout;
  const isSuperSetActive =
    isSuperSetMode ||
    workout?.isExpressSuperSet ||
    (workout?.exercises ? workout.exercises.some((e) => Boolean(e.superSetGroupId)) : false);

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isDiscardModalOpen, setIsDiscardModalOpen] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customExerciseName, setCustomExerciseName] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!workout?.startedAt) return;

    const calculateElapsed = () => {
      const start = new Date(workout.startedAt).getTime();
      const now = Date.now();
      const diff = Math.max(0, Math.floor((now - start) / 1000));
      setElapsedSeconds(diff);
    };

    calculateElapsed();
    const interval = setInterval(calculateElapsed, 1000);
    return () => clearInterval(interval);
  }, [workout?.startedAt]);

  const formatElapsedTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins
        .toString()
        .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartWorkout = () => {
    if (propOnStartWorkout) {
      propOnStartWorkout();
    } else {
      storeStartWorkout(`workout_${Date.now()}`);
    }
  };

  const handleFinish = async () => {
    setIsFinishing(true);
    try {
      if (propOnFinish) {
        await propOnFinish();
      } else {
        storeFinishWorkout();
      }
    } finally {
      setIsFinishing(false);
    }
  };

  const handleConfirmDiscard = () => {
    setIsDiscardModalOpen(false);
    if (propOnDiscard) {
      propOnDiscard();
    } else {
      storeDiscardWorkout();
    }
  };

  const handleAddExercise = async (
    exerciseId: string,
    exerciseName: string,
    imageUrl?: string | null,
    muscleGroup?: string | null
  ) => {
    if (!workout) return;
    try {
      if (propOnAddExercise) {
        await propOnAddExercise(exerciseId, exerciseName, imageUrl, muscleGroup);
      } else {
        const workoutExerciseId = `we_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        storeAddExercise(workoutExerciseId, exerciseId, exerciseName, imageUrl, muscleGroup);
        storeAddSet(workoutExerciseId);
      }
    } catch (error) {
      console.error('Failed to add exercise:', error);
    } finally {
      setIsPickerOpen(false);
      setSearchQuery('');
      setCustomExerciseName('');
    }
  };

  const handleAddExerciseClick = handleAddExercise;

  const handleAddCustomExercise = async () => {
    if (!customExerciseName.trim() || !workout) return;
    const name = customExerciseName.trim();
    const customId = `custom_${Date.now()}`;
    await handleAddExercise(customId, name);
  };

  const handleRemoveExercise = (workoutExerciseId: string) => {
    if (propOnRemoveExercise) {
      propOnRemoveExercise(workoutExerciseId);
    } else {
      storeRemoveExercise(workoutExerciseId);
    }
  };

  const handleAddSet = (workoutExerciseId: string) => {
    if (propOnAddSet) {
      propOnAddSet(workoutExerciseId);
    } else {
      storeAddSet(workoutExerciseId);
    }
  };

  const handleUpdateSet = (
    workoutExerciseId: string,
    setId: string,
    patch: Partial<Omit<DraftSet, 'id'>>
  ) => {
    if (propOnUpdateSet) {
      propOnUpdateSet(workoutExerciseId, setId, patch);
    } else {
      storeUpdateSet(workoutExerciseId, setId, patch);
    }
  };

  const handleToggleCompleteSet = (
    workoutExerciseId: string,
    set: DraftSet,
    hasSuperSetGroup?: boolean
  ) => {
    const nextCompleted = !set.completed;
    if (propOnLogSet) {
      propOnLogSet(workoutExerciseId, set.id);
    } else {
      storeUpdateSet(workoutExerciseId, set.id, { completed: nextCompleted });
      if (nextCompleted) {
        // Streamlined rest timer for Super-Sets (45s) vs standard (90s)
        const restDuration = hasSuperSetGroup || isSuperSetActive ? 45 : 90;
        storeStartRestTimer(restDuration);
      }
    }
  };

  const handleRemoveSet = (workoutExerciseId: string, setId: string) => {
    if (propOnRemoveSet) {
      propOnRemoveSet(workoutExerciseId, setId);
    } else {
      storeRemoveSet(workoutExerciseId, setId);
    }
  };

  const filteredExercises = availableExercises.filter(
    (ex) =>
      ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ex.muscleGroup && ex.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const groupedExercises = useMemo(() => {
    if (!workout?.exercises) return [];

    const groups: {
      isSuperSetGroup: boolean;
      superSetGroupId?: string | null;
      station?: string | null;
      exercises: Array<{ exercise: DraftWorkoutExercise; index: number }>;
    }[] = [];

    const superSetGroupMap = new Map<
      string,
      Array<{ exercise: DraftWorkoutExercise; index: number }>
    >();

    workout.exercises.forEach((exercise, index) => {
      if (exercise.superSetGroupId) {
        if (!superSetGroupMap.has(exercise.superSetGroupId)) {
          superSetGroupMap.set(exercise.superSetGroupId, []);
        }
        superSetGroupMap.get(exercise.superSetGroupId)!.push({ exercise, index });
      } else {
        groups.push({
          isSuperSetGroup: false,
          exercises: [{ exercise, index }]
        });
      }
    });

    superSetGroupMap.forEach((exercises, groupId) => {
      groups.push({
        isSuperSetGroup: true,
        superSetGroupId: groupId,
        station: exercises[0]?.exercise.superSetStation,
        exercises
      });
    });

    return groups;
  }, [workout?.exercises]);

  const renderExerciseCard = (exercise: DraftWorkoutExercise, exIndex: number) => (
    <Card key={exercise.id} className="p-4 sm:p-5">
      {/* Exercise Header */}
      <div className="flex items-center justify-between mb-4 border-b pb-3 border-gray-100">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
            {exIndex + 1}
          </span>
          <ExerciseImage
            imageUrl={exercise.imageUrl}
            muscleGroup={exercise.muscleGroup}
            alt={exercise.exerciseName}
            className="w-10 h-10 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0 overflow-hidden"
          />
          <div>
            <h3 className="font-semibold text-gray-900 text-base flex items-center gap-2">
              {exercise.exerciseName}
              {exercise.superSetGroupId && (
                <span
                  data-testid="exercise-superset-badge"
                  className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800"
                >
                  ⚡ Super-Set
                </span>
              )}
            </h3>
          </div>
        </div>

        {!isReadOnly && (
          <button
            type="button"
            onClick={() => handleRemoveExercise(exercise.id)}
            className="text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded transition-colors"
            aria-label={`Remove exercise ${exercise.exerciseName}`}
          >
            Remove Exercise
          </button>
        )}
      </div>

      {/* Sets Table */}
      <div className="space-y-2">
        <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-gray-500 px-2 py-1 bg-gray-50 rounded-md">
          <span className="col-span-1 text-center">Set</span>
          <span className="col-span-3">Weight</span>
          <span className="col-span-3">Reps</span>
          <span className="col-span-2">RPE</span>
          <span className="col-span-3 text-end">Status</span>
        </div>

        {exercise.sets.map((set, setIndex) => (
          <div
            key={set.id}
            className={`grid grid-cols-12 gap-2 items-center p-2 rounded-lg border transition-colors ${
              set.completed ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-gray-200'
            }`}
          >
            <div className="col-span-1 text-center font-bold text-xs text-gray-600">
              #{setIndex + 1}
            </div>

            <div className="col-span-3 flex items-center gap-1">
              <Input
                type="number"
                placeholder="0"
                value={set.weight !== null && set.weight !== undefined ? set.weight : ''}
                onChange={(e) =>
                  handleUpdateSet(exercise.id, set.id, {
                    weight: e.target.value === '' ? null : Number(e.target.value)
                  })
                }
                disabled={isReadOnly || set.completed}
                className="h-8 text-center text-xs p-1"
                aria-label={`Weight for set ${setIndex + 1}`}
              />
              <button
                type="button"
                onClick={() =>
                  handleUpdateSet(exercise.id, set.id, {
                    unit: set.unit === 'kg' ? 'lb' : 'kg'
                  })
                }
                disabled={isReadOnly || set.completed}
                className="text-[10px] font-bold px-1.5 py-1 rounded border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                aria-label={`Unit for set ${setIndex + 1}`}
              >
                {set.unit}
              </button>
            </div>

            <div className="col-span-3">
              <Input
                type="number"
                placeholder="0"
                value={set.reps !== null && set.reps !== undefined ? set.reps : ''}
                onChange={(e) =>
                  handleUpdateSet(exercise.id, set.id, {
                    reps: e.target.value === '' ? null : Number(e.target.value)
                  })
                }
                disabled={isReadOnly || set.completed}
                className="h-8 text-center text-xs p-1"
                aria-label={`Reps for set ${setIndex + 1}`}
              />
            </div>

            <div className="col-span-2">
              <Input
                type="number"
                placeholder="—"
                value={set.rpe !== null && set.rpe !== undefined ? set.rpe : ''}
                onChange={(e) =>
                  handleUpdateSet(exercise.id, set.id, {
                    rpe: e.target.value === '' ? null : Number(e.target.value)
                  })
                }
                disabled={isReadOnly || set.completed}
                className="h-8 text-center text-xs p-1"
                aria-label={`RPE for set ${setIndex + 1}`}
              />
            </div>

            <div className="col-span-3 flex items-center justify-end gap-1.5">
              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() =>
                    handleToggleCompleteSet(exercise.id, set, Boolean(exercise.superSetGroupId))
                  }
                  className={`h-8 px-2.5 rounded-md text-xs font-semibold transition-all ${
                    set.completed
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                  aria-label={`Complete set ${setIndex + 1}`}
                >
                  {set.completed ? '✓ Logged' : 'Log'}
                </button>
              )}

              {!isReadOnly && (
                <button
                  type="button"
                  onClick={() => handleRemoveSet(exercise.id, set.id)}
                  className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors text-xs"
                  aria-label={`Remove set ${setIndex + 1}`}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        ))}

        {!isReadOnly && (
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            onClick={() => handleAddSet(exercise.id)}
            className="mt-2 text-xs border border-dashed border-gray-300 hover:border-brand-300"
            aria-label={`Add set to ${exercise.exerciseName}`}
          >
            + Add Set
          </Button>
        )}
      </div>
    </Card>
  );

  if (!workout) {
    return (
      <Card className="p-8 text-center" role="region" aria-label="No active workout">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-600">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h2 className="mb-2 text-xl font-bold text-gray-900">No Active Workout</h2>
        <p className="mb-6 text-sm text-gray-500">
          You don't have a workout in progress. Ready to start training?
        </p>
        <Button onClick={handleStartWorkout} variant="primary">
          Start Workout
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6" role="region" aria-label="Active Workout View">
      {/* Header bar */}
      <Card className="p-4 md:p-6 border-brand-100 bg-gradient-to-r from-white to-brand-50/20">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                In Progress
              </span>
              {isSuperSetActive && (
                <span
                  data-testid="express-superset-mode-badge"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800"
                >
                  ⚡ Express Super-Set Mode
                </span>
              )}
              <span className="text-sm font-mono font-bold text-brand-700 bg-brand-100/60 px-2.5 py-0.5 rounded-md">
                ⏱ {formatElapsedTime(elapsedSeconds)}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{workoutName}</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Started at {new Date(workout.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          {!isReadOnly && (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setIsDiscardModalOpen(true)}
                aria-label="Discard workout"
              >
                Discard
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleFinish}
                isLoading={isFinishing}
                aria-label="Finish workout"
              >
                Finish Workout
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Exercises Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            Exercises ({workout.exercises.length})
          </h2>
          {!isReadOnly && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsPickerOpen(true)}
              aria-label="Add Exercise"
            >
              + Add Exercise
            </Button>
          )}
        </div>

        {workout.exercises.length === 0 ? (
          <Card className="p-8 text-center border-dashed border-2 border-gray-200">
            <p className="text-gray-500 text-sm mb-4">
              No exercises added yet. Click Add Exercise to begin building your workout.
            </p>
            {!isReadOnly && (
              <Button variant="secondary" size="sm" onClick={() => setIsPickerOpen(true)}>
                + Add Exercise
              </Button>
            )}
          </Card>
        ) : (
          groupedExercises.map((group, groupIdx) => {
            if (group.isSuperSetGroup) {
              return (
                <div
                  key={`superset_group_${group.superSetGroupId || groupIdx}`}
                  data-testid="superset-card"
                  aria-label="Super-Set Group"
                  className="rounded-xl border-2 border-amber-300 bg-amber-50/20 p-4 space-y-4 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between border-b border-amber-200 pb-2 gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        data-testid="superset-badge"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500 text-white shadow-xs"
                      >
                        ⚡ Express Super-Set Group
                      </span>
                      {group.station && (
                        <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-md">
                          Station: {group.station.replace(/_/g, ' ').toUpperCase()}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-medium text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded">
                      ⏱ Streamlined Rest: 45s between rounds
                    </span>
                  </div>

                  <div className="space-y-3">
                    {group.exercises.map(({ exercise, index }) =>
                      renderExerciseCard(exercise, index)
                    )}
                  </div>
                </div>
              );
            }

            return group.exercises.map(({ exercise, index }) => renderExerciseCard(exercise, index));
          })
        )}
      </div>

      {/* Workout Notes */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Workout Notes</h3>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add notes about how the workout felt, energy levels, injuries, etc..."
          disabled={isReadOnly}
          rows={3}
          className="w-full rounded-lg border border-gray-300 p-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:bg-gray-50"
          aria-label="Workout Notes"
        />
      </Card>

      {/* Rest Timer Container */}
      <RestTimer />

      {/* Exercise Picker Modal */}
      <Modal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        title="Add Exercise to Workout"
      >
        <div className="space-y-4">
          <Input
            placeholder="Search exercise by name or muscle group..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search exercise"
          />

          <div className="max-h-60 overflow-y-auto space-y-1 divide-y divide-gray-100">
            {filteredExercises.length > 0 ? (
              filteredExercises.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleAddExercise(ex.id, ex.name, ex.imageUrl, ex.muscleGroup)}
                  className="w-full flex items-center justify-between p-2 text-left hover:bg-brand-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <ExerciseImage
                      imageUrl={ex.imageUrl}
                      muscleGroup={ex.muscleGroup}
                      alt={ex.name}
                      className="w-8 h-8 rounded bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0 overflow-hidden"
                    />
                    <div>
                      <span className="font-medium text-sm text-gray-900">{ex.name}</span>
                      {ex.muscleGroup && (
                        <span className="ml-2 text-xs text-gray-500 font-normal">
                          ({ex.muscleGroup})
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-brand-600">+ Select</span>
                </button>
              ))
            ) : (
              <p className="text-xs text-gray-500 p-2 text-center">No matching exercises found.</p>
            )}
          </div>

          <div className="border-t border-gray-200 pt-3 mt-3">
            <p className="text-xs text-gray-500 mb-2 font-medium">Or add a custom exercise:</p>
            <div className="flex gap-2">
              <Input
                placeholder="Custom exercise name"
                value={customExerciseName}
                onChange={(e) => setCustomExerciseName(e.target.value)}
                aria-label="Custom exercise name"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={handleAddCustomExercise}
                disabled={!customExerciseName.trim()}
              >
                Add
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Discard Confirmation Modal */}
      <Modal
        isOpen={isDiscardModalOpen}
        onClose={() => setIsDiscardModalOpen(false)}
        title="Discard Workout?"
      >
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to discard this active workout? All logged sets and progress in this session will be lost.
        </p>
        <div className="flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsDiscardModalOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={handleConfirmDiscard}
            aria-label="Confirm discard"
          >
            Confirm Discard
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default ActiveWorkoutView;
