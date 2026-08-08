import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SetRow, SetData } from '@/components/SetRow';
import { useWorkoutStore } from '@/store/workoutStore';

describe('SetRow Component', () => {
  const mockSet: SetData = {
    id: 'set-1',
    setNumber: 1,
    weight: 80,
    reps: 10,
    isCompleted: false,
    type: 'normal',
  };

  const exerciseId = 'ex-1';

  beforeEach(() => {
    useWorkoutStore.setState({
      updateSet: jest.fn(),
      removeSet: jest.fn(),
      startRestTimer: jest.fn(),
    });
  });

  it('renders weight and reps correctly', () => {
    render(<SetRow exerciseId={exerciseId} set={mockSet} />);

    const weightInput = screen.getByLabelText('משקל בקילוגרם') as HTMLInputElement;
    const repsInput = screen.getByLabelText('מספר חזרות') as HTMLInputElement;

    expect(weightInput.value).toBe('80');
    expect(repsInput.value).toBe('10');
  });

  it('calls updateSet when inputs change', () => {
    const updateSetMock = jest.fn();
    useWorkoutStore.setState({ updateSet: updateSetMock });

    render(<SetRow exerciseId={exerciseId} set={mockSet} />);

    const weightInput = screen.getByLabelText('משקל בקילוגרם');
    fireEvent.change(weightInput, { target: { value: '85' } });

    expect(updateSetMock).toHaveBeenCalledWith(exerciseId, 'set-1', { weight: 85 });
  });

  it('toggles completion state and starts rest timer when completed', () => {
    const updateSetMock = jest.fn();
    const startRestTimerMock = jest.fn();

    useWorkoutStore.setState({
      updateSet: updateSetMock,
      startRestTimer: startRestTimerMock,
    });

    render(<SetRow exerciseId={exerciseId} set={mockSet} defaultRestSeconds={60} />);

    const checkButton = screen.getByLabelText('סמן סט כהושלם');
    fireEvent.click(checkButton);

    expect(updateSetMock).toHaveBeenCalledWith(exerciseId, 'set-1', { isCompleted: true });
    expect(startRestTimerMock).toHaveBeenCalledWith(60);
  });

  it('calls removeSet when delete button is clicked', () => {
    const removeSetMock = jest.fn();
    useWorkoutStore.setState({ removeSet: removeSetMock });

    render(<SetRow exerciseId={exerciseId} set={mockSet} />);

    const deleteButton = screen.getByLabelText('מחק סט');
    fireEvent.click(deleteButton);

    expect(removeSetMock).toHaveBeenCalledWith(exerciseId, 'set-1');
  });
});