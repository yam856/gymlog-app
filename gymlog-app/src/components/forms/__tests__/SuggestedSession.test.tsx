import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SuggestedSession } from '../SuggestedSession';
import { api } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  api: {
    get: jest.fn()
  }
}));

const mockSuggestion = {
  pattern: 'push',
  patternLabel: 'Push',
  rationale: 'Balanced push workout targeting chest, shoulders, and triceps.',
  patternsTrainedThisWeek: [],
  sessionsThisWeek: 1,
  exercises: [
    {
      exerciseId: 'ex_bench_press',
      name: 'Bench Press',
      muscleGroup: 'chest',
      equipment: 'barbell',
      category: 'barbell',
      lastPerformance: {
        performedOn: '2025-02-15',
        sets: [{ setNumber: 1, reps: 10, weight: 80, unit: 'kg', rpe: 8 }],
        topSet: { setNumber: 1, reps: 10, weight: 80, unit: 'kg', rpe: 8 },
        volumeKg: 800
      }
    },
    {
      exerciseId: 'ex_overhead_press',
      name: 'Overhead Press',
      muscleGroup: 'shoulders',
      equipment: 'barbell',
      category: 'barbell',
      lastPerformance: null
    }
  ]
};

describe('SuggestedSession Component', () => {
  const onAddExercise = jest.fn();
  const onPrimeHistory = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (api.get as jest.Mock).mockResolvedValue(mockSuggestion);
  });

  it('renders suggested exercises after API call resolves and primes history', async () => {
    render(
      <SuggestedSession
        onAddExercise={onAddExercise}
        onPrimeHistory={onPrimeHistory}
        existingExerciseIds={[]}
      />
    );

    expect(screen.getByText(/Building today's plan…/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Suggested: Push Day')).toBeInTheDocument();
    });

    expect(screen.getByText('Bench Press')).toBeInTheDocument();
    expect(screen.getByText('Overhead Press')).toBeInTheDocument();

    expect(onPrimeHistory).toHaveBeenCalledWith('ex_bench_press', mockSuggestion.exercises[0].lastPerformance);
    expect(onPrimeHistory).toHaveBeenCalledWith('ex_overhead_press', null);
  });

  it('triggers onAddExercise with valid exercise parameters (exerciseId and exerciseName) on Add click', async () => {
    onAddExercise.mockResolvedValue(undefined);

    render(
      <SuggestedSession
        onAddExercise={onAddExercise}
        onPrimeHistory={onPrimeHistory}
        existingExerciseIds={[]}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Suggested: Push Day')).toBeInTheDocument();
    });

    const addButtons = screen.getAllByRole('button', { name: /^Add$/i });
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      expect(onAddExercise).toHaveBeenCalledWith({
        id: 'ex_bench_press',
        name: 'Bench Press',
        exerciseId: 'ex_bench_press',
        exerciseName: 'Bench Press'
      });
    });
  });

  it('triggers onAddExercise for all exercises sequentially on Add All click', async () => {
    onAddExercise.mockResolvedValue(undefined);

    render(
      <SuggestedSession
        onAddExercise={onAddExercise}
        onPrimeHistory={onPrimeHistory}
        existingExerciseIds={[]}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Suggested: Push Day')).toBeInTheDocument();
    });

    const addAllBtn = screen.getByRole('button', { name: /Add all 2 exercises/i });
    fireEvent.click(addAllBtn);

    await waitFor(() => {
      expect(onAddExercise).toHaveBeenCalledTimes(2);
      expect(onAddExercise).toHaveBeenNthCalledWith(1, {
        id: 'ex_bench_press',
        name: 'Bench Press',
        exerciseId: 'ex_bench_press',
        exerciseName: 'Bench Press'
      });
      expect(onAddExercise).toHaveBeenNthCalledWith(2, {
        id: 'ex_overhead_press',
        name: 'Overhead Press',
        exerciseId: 'ex_overhead_press',
        exerciseName: 'Overhead Press'
      });
    });
  });
});
