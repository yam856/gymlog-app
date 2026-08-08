import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { SetRow, SetData } from '../SetRow';
import { useWorkoutStore } from '@/store/workoutStore';

describe('SetRow Component', () => {
  const mockSet: SetData = {
    id: 'set_1',
    setNumber: 1,
    weight: 80,
    reps: 10,
    completed: false,
    type: 'normal',
  };

  const updateSetMock = jest.fn();
  const removeSetMock = jest.fn();
  const startRestTimerMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    useWorkoutStore.setState({
      updateSet: updateSetMock,
      removeSet: removeSetMock,
      startRestTimer: startRestTimerMock,
    });
  });

  it('renders set row with correct set number, weight, and reps', () => {
    render(<SetRow exerciseId="ex_1" set={mockSet} />);

    expect(screen.getByText('1')).toBeInTheDocument();
    
    const weightInput = screen.getByLabelText('משקל בקילוגרם') as HTMLInputElement;
    const repsInput = screen.getByLabelText('מספר חזרות') as HTMLInputElement;

    expect(weightInput.value).toBe('80');
    expect(repsInput.value).toBe('10');
  });

  it('handles weight change with numeric value', () => {
    render(<SetRow exerciseId="ex_1" set={mockSet} />);

    const weightInput = screen.getByLabelText('משקל בקילוגרם');
    fireEvent.change(weightInput, { target: { value: '95' } });

    expect(updateSetMock).toHaveBeenCalledWith('ex_1', 'set_1', { weight: 95 });
  });

  it('handles empty string weight input by passing null to updateSet', () => {
    render(<SetRow exerciseId="ex_1" set={mockSet} />);

    const weightInput = screen.getByLabelText('משקל בקילוגרם');
    fireEvent.change(weightInput, { target: { value: '' } });

    expect(updateSetMock).toHaveBeenCalledWith('ex_1', 'set_1', { weight: null });
  });

  it('handles reps change with numeric value', () => {
    render(<SetRow exerciseId="ex_1" set={mockSet} />);

    const repsInput = screen.getByLabelText('מספר חזרות');
    fireEvent.change(repsInput, { target: { value: '12' } });

    expect(updateSetMock).toHaveBeenCalledWith('ex_1', 'set_1', { reps: 12 });
  });

  it('handles empty string reps input by passing null to updateSet', () => {
    render(<SetRow exerciseId="ex_1" set={mockSet} />);

    const repsInput = screen.getByLabelText('מספר חזרות');
    fireEvent.change(repsInput, { target: { value: '' } });

    expect(updateSetMock).toHaveBeenCalledWith('ex_1', 'set_1', { reps: null });
  });

  it('renders empty inputs when set.weight and set.reps are null', () => {
    const nullSet: SetData = {
      id: 'set_2',
      setNumber: 2,
      weight: null,
      reps: null,
      completed: false,
    };

    render(<SetRow exerciseId="ex_1" set={nullSet} />);

    const weightInput = screen.getByLabelText('משקל בקילוגרם') as HTMLInputElement;
    const repsInput = screen.getByLabelText('מספר חזרות') as HTMLInputElement;

    expect(weightInput.value).toBe('');
    expect(repsInput.value).toBe('');
  });

  it('toggles set complete status and triggers rest timer when set completed', () => {
    render(<SetRow exerciseId="ex_1" set={mockSet} defaultRestSeconds={120} />);

    const completeBtn = screen.getByLabelText('סמן סט כהושלם');
    fireEvent.click(completeBtn);

    expect(updateSetMock).toHaveBeenCalledWith('ex_1', 'set_1', { completed: true });
    expect(startRestTimerMock).toHaveBeenCalledWith(120);
  });

  it('does not trigger rest timer when uncompleting a set', () => {
    const completedSet: SetData = {
      ...mockSet,
      completed: true,
    };

    render(<SetRow exerciseId="ex_1" set={completedSet} />);

    const completeBtn = screen.getByLabelText('סמן סט כהושלם');
    fireEvent.click(completeBtn);

    expect(updateSetMock).toHaveBeenCalledWith('ex_1', 'set_1', { completed: false });
    expect(startRestTimerMock).not.toHaveBeenCalled();
  });

  it('cycles set type on set type button click', () => {
    render(<SetRow exerciseId="ex_1" set={mockSet} />);

    const setTypeBtn = screen.getByText('1');
    fireEvent.click(setTypeBtn);

    expect(updateSetMock).toHaveBeenCalledWith('ex_1', 'set_1', { type: 'warmup' });
  });

  it('renders correct set type character for warmup, drop, failure sets', () => {
    const warmupSet: SetData = { ...mockSet, type: 'warmup' };
    const { rerender } = render(<SetRow exerciseId="ex_1" set={warmupSet} />);
    expect(screen.getByText('W')).toBeInTheDocument();

    const dropSet: SetData = { ...mockSet, type: 'drop' };
    rerender(<SetRow exerciseId="ex_1" set={dropSet} />);
    expect(screen.getByText('D')).toBeInTheDocument();

    const failureSet: SetData = { ...mockSet, type: 'failure' };
    rerender(<SetRow exerciseId="ex_1" set={failureSet} />);
    expect(screen.getByText('F')).toBeInTheDocument();
  });

  it('removes set when remove set button is clicked', () => {
    render(<SetRow exerciseId="ex_1" set={mockSet} />);

    const removeBtn = screen.getByLabelText('מחק סט');
    fireEvent.click(removeBtn);

    expect(removeSetMock).toHaveBeenCalledWith('ex_1', 'set_1');
  });
});
