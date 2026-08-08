import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { WorkoutSelector } from '../WorkoutSelector';
import type { LoggedWorkoutHistoryItem } from '@/lib/workoutGenerator';

describe('WorkoutSelector Component', () => {
  const mockPreferences = {
    workoutSplit: 'UPPER_LOWER' as const,
    fitnessGoal: 'hypertrophy',
    daysPerWeek: 4
  };

  const mockRecentHistory: LoggedWorkoutHistoryItem[] = [
    { startedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), templateKey: 'UPPER_1', name: 'Upper Body 1' }
  ];

  it('renders quick-select buttons for UPPER_1, UPPER_2, LOWER_1, LOWER_2', () => {
    render(
      <WorkoutSelector
        preferences={mockPreferences}
        recentWorkouts={[]}
      />
    );

    expect(screen.getByText('Workout Launcher')).toBeInTheDocument();
    expect(screen.getByTestId('quick-select-UPPER_1')).toBeInTheDocument();
    expect(screen.getByTestId('quick-select-UPPER_2')).toBeInTheDocument();
    expect(screen.getByTestId('quick-select-LOWER_1')).toBeInTheDocument();
    expect(screen.getByTestId('quick-select-LOWER_2')).toBeInTheDocument();
  });

  it('highlights recommended workout based on history and displays rationale', () => {
    // When UPPER_1 was done yesterday, LOWER_1 should be recommended next.
    render(
      <WorkoutSelector
        preferences={mockPreferences}
        recentWorkouts={mockRecentHistory}
      />
    );

    expect(screen.getAllByText(/Lower Body 1/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/hasn't been completed yet/i)).toBeInTheDocument();
  });

  it('updates selection when a quick-select button is clicked', () => {
    const handleSelectTemplate = jest.fn();

    render(
      <WorkoutSelector
        preferences={mockPreferences}
        recentWorkouts={[]}
        onSelectTemplate={handleSelectTemplate}
      />
    );

    const upper2Btn = screen.getByTestId('quick-select-UPPER_2');
    fireEvent.click(upper2Btn);

    expect(handleSelectTemplate).toHaveBeenCalledWith('UPPER_2');
    expect(screen.getAllByText(/Upper Body 2/i)[0]).toBeInTheDocument();
  });

  it('triggers onStartWorkout when start button is clicked', () => {
    const handleStartWorkout = jest.fn();

    render(
      <WorkoutSelector
        preferences={mockPreferences}
        recentWorkouts={[]}
        onStartWorkout={handleStartWorkout}
      />
    );

    const startBtn = screen.getByTestId('start-selected-workout-btn');
    fireEvent.click(startBtn);

    expect(handleStartWorkout).toHaveBeenCalledWith('UPPER_1');
  });
});
