import { renderHook, act } from '@testing-library/react';
import { useWorkoutState } from '../useWorkoutState';
import { useWorkoutStore } from '@/store/workoutStore';
import { api } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  api: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn()
  }
}));

describe('useWorkoutState Hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useWorkoutStore.setState({
      activeWorkout: null,
      restTimer: { isRunning: false, durationSeconds: 0, remainingSeconds: 0 }
    });
  });

  it('starts a workout via API and updates store', async () => {
    (api.post as jest.Mock).mockResolvedValueOnce({ id: 'workout_999' });

    const { result } = renderHook(() => useWorkoutState());

    await act(async () => {
      await result.current.startWorkout();
    });

    expect(api.post).toHaveBeenCalledWith('/api/workouts', {});
    expect(useWorkoutStore.getState().activeWorkout?.id).toBe('workout_999');
  });

  it('adds an exercise with non-existent exerciseId by providing exerciseName to API', async () => {
    (api.post as jest.Mock).mockResolvedValueOnce({
      id: 'we_100',
      exerciseId: 'non_existent_ex_id'
    });

    const { result } = renderHook(() => useWorkoutState());

    // First start workout in store
    useWorkoutStore.getState().startWorkout('workout_999');

    await act(async () => {
      await result.current.addExercise('workout_999', 'non_existent_ex_id', 'Custom Cable Fly');
    });

    expect(api.post).toHaveBeenCalledWith('/api/workouts/workout_999/exercises', {
      exerciseId: 'non_existent_ex_id',
      exerciseName: 'Custom Cable Fly'
    });

    const activeExercises = useWorkoutStore.getState().activeWorkout?.exercises;
    expect(activeExercises).toHaveLength(1);
    expect(activeExercises?.[0]).toEqual({
      id: 'we_100',
      exerciseId: 'non_existent_ex_id',
      exerciseName: 'Custom Cable Fly',
      order: 0,
      sets: []
    });
  });

  it('finishes a workout via API and clears store', async () => {
    (api.patch as jest.Mock).mockResolvedValueOnce({});
    useWorkoutStore.getState().startWorkout('workout_999');

    const { result } = renderHook(() => useWorkoutState());

    await act(async () => {
      await result.current.finishWorkout();
    });

    expect(api.patch).toHaveBeenCalledWith('/api/workouts/workout_999', { status: 'completed' });
    expect(useWorkoutStore.getState().activeWorkout).toBeNull();
  });
});
