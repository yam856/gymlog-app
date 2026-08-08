import { useWorkoutStore } from '@/store/workoutStore';
import type { Workout } from '@/types';

describe('useWorkoutStore', () => {
  beforeEach(() => {
    useWorkoutStore.getState().discardWorkout();
    useWorkoutStore.getState().stopRestTimer();
  });

  it('should start a workout with a given ID', () => {
    useWorkoutStore.getState().startWorkout('workout_123');
    const state = useWorkoutStore.getState();

    expect(state.activeWorkout).not.toBeNull();
    expect(state.activeWorkout?.id).toBe('workout_123');
    expect(state.activeWorkout?.exercises).toEqual([]);
    expect(state.activeWorkout?.startedAt).toBeDefined();
  });

  it('should add and remove an exercise correctly', () => {
    useWorkoutStore.getState().startWorkout('workout_123');

    // Add exercise
    useWorkoutStore.getState().addExercise('we_1', 'ex_bench', 'Bench Press');
    let state = useWorkoutStore.getState();
    expect(state.activeWorkout?.exercises).toHaveLength(1);
    expect(state.activeWorkout?.exercises[0]).toEqual({
      id: 'we_1',
      exerciseId: 'ex_bench',
      exerciseName: 'Bench Press',
      order: 0,
      sets: [],
    });

    // Remove exercise
    useWorkoutStore.getState().removeExercise('we_1');
    state = useWorkoutStore.getState();
    expect(state.activeWorkout?.exercises).toHaveLength(0);
  });

  it('should add, update, complete, and remove sets', () => {
    useWorkoutStore.getState().startWorkout('workout_123');
    useWorkoutStore.getState().addExercise('we_1', 'ex_bench', 'Bench Press');

    // Add Set
    const setId = useWorkoutStore.getState().addSet('we_1');
    let exercise = useWorkoutStore.getState().activeWorkout?.exercises[0];
    expect(exercise?.sets).toHaveLength(1);
    expect(exercise?.sets[0].id).toBe(setId);
    expect(exercise?.sets[0].completed).toBe(false);

    // Update Set
    useWorkoutStore.getState().updateSet('we_1', setId, { weight: 100, reps: 5, rpe: 8 });
    exercise = useWorkoutStore.getState().activeWorkout?.exercises[0];
    expect(exercise?.sets[0].weight).toBe(100);
    expect(exercise?.sets[0].reps).toBe(5);
    expect(exercise?.sets[0].rpe).toBe(8);

    // Complete Set
    useWorkoutStore.getState().completeSet('we_1', setId);
    exercise = useWorkoutStore.getState().activeWorkout?.exercises[0];
    expect(exercise?.sets[0].completed).toBe(true);

    // Remove Set
    useWorkoutStore.getState().removeSet('we_1', setId);
    exercise = useWorkoutStore.getState().activeWorkout?.exercises[0];
    expect(exercise?.sets).toHaveLength(0);
  });

  it('should manage rest timer ticks and termination', () => {
    useWorkoutStore.getState().startRestTimer(3);
    let timer = useWorkoutStore.getState().restTimer;
    expect(timer.isRunning).toBe(true);
    expect(timer.remainingSeconds).toBe(3);

    // Tick 1
    useWorkoutStore.getState().tickRestTimer();
    timer = useWorkoutStore.getState().restTimer;
    expect(timer.remainingSeconds).toBe(2);

    // Tick 2 & 3
    useWorkoutStore.getState().tickRestTimer();
    useWorkoutStore.getState().tickRestTimer();
    timer = useWorkoutStore.getState().restTimer;
    expect(timer.remainingSeconds).toBe(0);
    expect(timer.isRunning).toBe(false);
  });

  it('should hydrate a server workout into draft format', () => {
    const mockServerWorkout: Workout = {
      id: 'srv_w_1',
      startedAt: '2026-08-01T10:00:00Z',
      completedAt: null,
      workoutExercises: [
        {
          id: 'we_srv_1',
          workoutId: 'srv_w_1',
          exerciseId: 'ex_squat',
          order: 0,
          notes: null,
          exercise: { name: 'Squat' } as any,
          sets: [
            {
              id: 'set_srv_1',
              workoutExerciseId: 'we_srv_1',
              reps: 8,
              weight: 120,
              unit: 'kg',
              rpe: 9,
              completedAt: '2026-08-01T10:15:00Z',
            } as any,
          ],
        },
      ],
    } as any;

    useWorkoutStore.getState().hydrateWorkout(mockServerWorkout);
    const draft = useWorkoutStore.getState().activeWorkout;

    expect(draft?.id).toBe('srv_w_1');
    expect(draft?.exercises).toHaveLength(1);
    expect(draft?.exercises[0].exerciseName).toBe('Squat');
    expect(draft?.exercises[0].sets[0].completed).toBe(true);
  });
});