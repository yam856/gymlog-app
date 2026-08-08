import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RestTimer } from '@/components/RestTimer';
import { useWorkoutStore } from '@/store/workoutStore';

describe('RestTimer Component', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    act(() => {
      useWorkoutStore.getState().stopRestTimer();
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should not render when timer is stopped and remaining time is 0', () => {
    const { container } = render(<RestTimer />);
    expect(container.firstChild).toBeNull();
  });

  it('should render correct formatted time when timer is running', () => {
    act(() => {
      useWorkoutStore.getState().startRestTimer(90); // 1:30
    });

    render(<RestTimer />);
    expect(screen.getByText('01:30')).toBeInTheDocument();
  });

  it('should tick down every second', () => {
    act(() => {
      useWorkoutStore.getState().startRestTimer(5);
    });

    render(<RestTimer />);
    expect(screen.getByText('00:05')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(2000);
    });

    expect(screen.getByText('00:03')).toBeInTheDocument();
  });

  it('should stop timer when stop button is clicked', async () => {
    act(() => {
      useWorkoutStore.getState().startRestTimer(60);
    });

    render(<RestTimer />);
    const stopButton = screen.getByRole('button', { name: /סיום/i });

    act(() => {
      stopButton.click();
    });

    expect(useWorkoutStore.getState().restTimer.isRunning).toBe(false);
  });
});