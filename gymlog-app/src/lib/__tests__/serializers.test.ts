import { serializeWorkout } from '../serializers';
import type { UserPreferences, UserProfile, WorkoutSplit, Exercise } from '@/types';

describe('Serializers & Schema Types', () => {
  it('serializes workout with optional imageUrl on exercise', () => {
    const mockWorkout = {
      id: 'w_1',
      userId: 'u_1',
      status: 'in_progress' as const,
      startedAt: new Date('2025-01-01T10:00:00Z'),
      finishedAt: null,
      notes: 'Test note',
      createdAt: new Date('2025-01-01T10:00:00Z'),
      updatedAt: new Date('2025-01-01T10:00:00Z'),
      workoutExercises: [
        {
          id: 'we_1',
          workoutId: 'w_1',
          exerciseId: 'ex_1',
          order: 0,
          createdAt: new Date('2025-01-01T10:00:00Z'),
          exercise: {
            id: 'ex_1',
            name: 'Bench Press',
            description: 'Barbell chest press',
            imageUrl: 'https://example.com/bench.png',
            muscleGroup: 'chest',
            equipment: 'barbell',
            category: 'compound',
            createdAt: new Date('2025-01-01T10:00:00Z'),
            updatedAt: new Date('2025-01-01T10:00:00Z'),
          },
          sets: [
            {
              id: 's_1',
              workoutExerciseId: 'we_1',
              setNumber: 1,
              reps: 10,
              weight: 80,
              unit: 'kg',
              rpe: 8,
              isPersonalRecord: false,
              completedAt: new Date('2025-01-01T10:05:00Z'),
              createdAt: new Date('2025-01-01T10:05:00Z'),
              updatedAt: new Date('2025-01-01T10:05:00Z'),
            },
          ],
        },
      ],
    };

    const serialized = serializeWorkout(mockWorkout as any);
    expect(serialized.id).toBe('w_1');
    expect(serialized.workoutExercises[0]?.exercise.imageUrl).toBe('https://example.com/bench.png');
  });

  it('handles user preferences and workout splits types', () => {
    const splits: WorkoutSplit[] = ['UPPER_LOWER', 'PUSH_PULL', 'PPL', 'FULL_BODY'];
    expect(splits).toHaveLength(4);

    const prefs: UserPreferences = {
      workoutSplit: 'UPPER_LOWER',
      daysPerWeek: 4,
      fitnessGoal: 'Hypertrophy',
    };
    expect(prefs.workoutSplit).toBe('UPPER_LOWER');
    expect(prefs.daysPerWeek).toBe(4);
    expect(prefs.fitnessGoal).toBe('Hypertrophy');

    const exercise: Exercise = {
      id: 'ex_1',
      name: 'Squat',
      description: null,
      imageUrl: null,
      muscleGroup: 'legs',
      equipment: 'barbell',
      category: 'compound',
      createdAt: '2025-01-01T10:00:00Z',
      updatedAt: '2025-01-01T10:00:00Z',
    };
    expect(exercise.imageUrl).toBeNull();
  });
});
