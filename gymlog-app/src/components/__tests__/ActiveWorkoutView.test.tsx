import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { ActiveWorkoutView } from '../ActiveWorkoutView';
import { useWorkoutStore, DraftWorkout } from '@/store/workoutStore';

const getMockWorkout = (): DraftWorkout => ({
  id: 'workout_123',
  startedAt: new Date(Date.now() - 3665000).toISOString(), // 1 hour, 1 minute, 5 seconds ago
  exercises: [
    {
      id: 'we_1',
      exerciseId: 'ex_bench_press',
      exerciseName: 'Bench Press',
      order: 0,
      sets: [
        {
          id: 'set_1',
          reps: 10,
          weight: 80,
          unit: 'kg',
          rpe: 8,
          completed: false
        },
        {
          id: 'set_2',
          reps: 8,
          weight: 85,
          unit: 'kg',
          rpe: 9,
          completed: true
        }
      ]
    }
  ]
});

const mockSuperSetWorkout: DraftWorkout = {
  id: 'workout_express_1',
  startedAt: new Date().toISOString(),
  isExpressSuperSet: true,
  exercises: [
    {
      id: 'we_ss_1',
      exerciseId: 'ex_cable_fly',
      exerciseName: 'Cable Chest Fly',
      muscleGroup: 'Chest',
      superSetGroupId: 'superset_1',
      superSetStation: 'cable',
      order: 0,
      sets: [
        { id: 'set_ss_1', reps: 12, weight: 25, unit: 'kg', rpe: 8, completed: false }
      ]
    },
    {
      id: 'we_ss_2',
      exerciseId: 'ex_cable_row',
      exerciseName: 'Seated Cable Row',
      muscleGroup: 'Back',
      superSetGroupId: 'superset_1',
      superSetStation: 'cable',
      order: 1,
      sets: [
        { id: 'set_ss_2', reps: 10, weight: 60, unit: 'kg', rpe: 8, completed: false }
      ]
    }
  ]
};

describe('ActiveWorkoutView Component', () => {
  let mockWorkout: DraftWorkout;

  beforeEach(() => {
    jest.useFakeTimers();
    mockWorkout = getMockWorkout();
    // Reset store state
    useWorkoutStore.setState({
      activeWorkout: null,
      restTimer: { isRunning: false, durationSeconds: 0, remainingSeconds: 0 },
      startWorkout: jest.fn(),
      finishWorkout: jest.fn(),
      discardWorkout: jest.fn(),
      addExercise: jest.fn(),
      removeExercise: jest.fn(),
      addSet: jest.fn().mockReturnValue('set_new'),
      updateSet: jest.fn(),
      removeSet: jest.fn(),
      startRestTimer: jest.fn(),
      stopRestTimer: jest.fn()
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('No Active Workout State', () => {
    it('renders "No Active Workout" when no workout is provided or in store', () => {
      render(<ActiveWorkoutView workout={null} />);

      expect(screen.getByRole('region', { name: /No active workout/i })).toBeInTheDocument();
      expect(screen.getByText('No Active Workout')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Start Workout/i })).toBeInTheDocument();
    });

    it('calls onStartWorkout prop when "Start Workout" button is clicked', () => {
      const onStartWorkout = jest.fn();
      render(<ActiveWorkoutView workout={null} onStartWorkout={onStartWorkout} />);

      const startBtn = screen.getByRole('button', { name: /Start Workout/i });
      fireEvent.click(startBtn);

      expect(onStartWorkout).toHaveBeenCalledTimes(1);
    });

    it('calls store startWorkout when "Start Workout" button is clicked without prop', () => {
      const startWorkoutMock = jest.fn();
      useWorkoutStore.setState({ startWorkout: startWorkoutMock });

      render(<ActiveWorkoutView workout={null} />);

      const startBtn = screen.getByRole('button', { name: /Start Workout/i });
      fireEvent.click(startBtn);

      expect(startWorkoutMock).toHaveBeenCalledWith(expect.stringMatching(/^workout_\d+/));
    });
  });

  describe('Active Workout Display', () => {
    it('renders workout header, default name and elapsed time formatted with hours', () => {
      render(<ActiveWorkoutView workout={mockWorkout} />);

      expect(screen.getByRole('heading', { name: 'Active Workout', level: 1 })).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('Exercises (1)')).toBeInTheDocument();
      expect(screen.getByText('Bench Press')).toBeInTheDocument();
      expect(screen.getByText(/01:01:05/)).toBeInTheDocument();
    });

    it('updates elapsed time as timer ticks', () => {
      render(<ActiveWorkoutView workout={mockWorkout} />);

      act(() => {
        jest.advanceTimersByTime(2000);
      });

      expect(screen.getByText(/01:01:07/)).toBeInTheDocument();
    });

    it('renders custom workout name when provided', () => {
      render(<ActiveWorkoutView workout={mockWorkout} workoutName="Upper Body Power" />);

      expect(screen.getByRole('heading', { name: 'Upper Body Power', level: 1 })).toBeInTheDocument();
    });

    it('renders sets with correct values', () => {
      render(<ActiveWorkoutView workout={mockWorkout} />);

      const weightInputSet1 = screen.getByLabelText('Weight for set 1') as HTMLInputElement;
      const repsInputSet1 = screen.getByLabelText('Reps for set 1') as HTMLInputElement;
      const rpeInputSet1 = screen.getByLabelText('RPE for set 1') as HTMLInputElement;

      expect(weightInputSet1.value).toBe('80');
      expect(repsInputSet1.value).toBe('10');
      expect(rpeInputSet1.value).toBe('8');

      const weightInputSet2 = screen.getByLabelText('Weight for set 2') as HTMLInputElement;
      expect(weightInputSet2.value).toBe('85');
    });

    it('renders empty exercise message when active workout has no exercises', () => {
      const emptyWorkout: DraftWorkout = {
        id: 'workout_empty',
        startedAt: new Date().toISOString(),
        exercises: []
      };

      render(<ActiveWorkoutView workout={emptyWorkout} />);

      expect(
        screen.getByText('No exercises added yet. Click Add Exercise to begin building your workout.')
      ).toBeInTheDocument();
    });

    it('renders exercise image when imageUrl is provided, and muscle group fallback icon when omitted', () => {
      const workoutWithImages: DraftWorkout = {
        id: 'workout_img',
        startedAt: new Date().toISOString(),
        exercises: [
          {
            id: 'we_img_1',
            exerciseId: 'ex_bench',
            exerciseName: 'Bench Press',
            imageUrl: 'https://example.com/bench.png',
            muscleGroup: 'Chest',
            order: 0,
            sets: []
          },
          {
            id: 'we_img_2',
            exerciseId: 'ex_squat',
            exerciseName: 'Squat',
            imageUrl: null,
            muscleGroup: 'Legs',
            order: 1,
            sets: []
          }
        ]
      };

      render(<ActiveWorkoutView workout={workoutWithImages} />);

      const images = screen.getAllByTestId('exercise-image');
      expect(images).toHaveLength(1);
      expect((images[0] as HTMLImageElement).src).toBe('https://example.com/bench.png');

      const fallbacks = screen.getAllByTestId('muscle-group-fallback');
      expect(fallbacks.length).toBeGreaterThanOrEqual(1);
      expect(screen.getByRole('img', { name: /legs icon/i })).toBeInTheDocument();
    });
  });

  describe('Updating Sets', () => {
    it('calls onUpdateSet when weight, reps, or RPE input changes', () => {
      const onUpdateSet = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onUpdateSet={onUpdateSet} />);

      const weightInput = screen.getByLabelText('Weight for set 1');
      fireEvent.change(weightInput, { target: { value: '90' } });

      expect(onUpdateSet).toHaveBeenCalledWith('we_1', 'set_1', { weight: 90 });

      const repsInput = screen.getByLabelText('Reps for set 1');
      fireEvent.change(repsInput, { target: { value: '12' } });

      expect(onUpdateSet).toHaveBeenCalledWith('we_1', 'set_1', { reps: 12 });

      const rpeInput = screen.getByLabelText('RPE for set 1');
      fireEvent.change(rpeInput, { target: { value: '9.5' } });

      expect(onUpdateSet).toHaveBeenCalledWith('we_1', 'set_1', { rpe: 9.5 });
    });

    it('handles clearing weight, reps, or RPE values (empty string to null)', () => {
      const onUpdateSet = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onUpdateSet={onUpdateSet} />);

      const weightInput = screen.getByLabelText('Weight for set 1');
      fireEvent.change(weightInput, { target: { value: '' } });

      expect(onUpdateSet).toHaveBeenCalledWith('we_1', 'set_1', { weight: null });
    });

    it('calls store updateSet when input changes and no prop provided', () => {
      const updateSetMock = jest.fn();
      useWorkoutStore.setState({ updateSet: updateSetMock });

      render(<ActiveWorkoutView workout={mockWorkout} />);

      const weightInput = screen.getByLabelText('Weight for set 1');
      fireEvent.change(weightInput, { target: { value: '100' } });

      expect(updateSetMock).toHaveBeenCalledWith('we_1', 'set_1', { weight: 100 });
    });

    it('toggles weight unit (kg/lb) when unit button is clicked', () => {
      const onUpdateSet = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onUpdateSet={onUpdateSet} />);

      const unitBtn = screen.getByLabelText('Unit for set 1');
      expect(unitBtn).toHaveTextContent('kg');

      fireEvent.click(unitBtn);
      expect(onUpdateSet).toHaveBeenCalledWith('we_1', 'set_1', { unit: 'lb' });
    });

    it('logs/completes set when Log button is clicked', () => {
      const onLogSet = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onLogSet={onLogSet} />);

      const logBtn = screen.getByLabelText('Complete set 1');
      fireEvent.click(logBtn);

      expect(onLogSet).toHaveBeenCalledWith('we_1', 'set_1');
    });

    it('updates set and starts rest timer when logging set without prop handler', () => {
      const updateSetMock = jest.fn();
      const startRestTimerMock = jest.fn();
      useWorkoutStore.setState({ updateSet: updateSetMock, startRestTimer: startRestTimerMock });

      render(<ActiveWorkoutView workout={mockWorkout} />);

      const logBtn = screen.getByLabelText('Complete set 1');
      fireEvent.click(logBtn);

      expect(updateSetMock).toHaveBeenCalledWith('we_1', 'set_1', { completed: true });
      expect(startRestTimerMock).toHaveBeenCalledWith(90);
    });
  });

  describe('Managing Exercises & Sets', () => {
    it('calls onAddSet when "+ Add Set" button is clicked', () => {
      const onAddSet = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onAddSet={onAddSet} />);

      const addSetBtn = screen.getByLabelText('Add set to Bench Press');
      fireEvent.click(addSetBtn);

      expect(onAddSet).toHaveBeenCalledWith('we_1');
    });

    it('calls store addSet when "+ Add Set" is clicked without prop', () => {
      const addSetMock = jest.fn();
      useWorkoutStore.setState({ addSet: addSetMock });

      render(<ActiveWorkoutView workout={mockWorkout} />);

      const addSetBtn = screen.getByLabelText('Add set to Bench Press');
      fireEvent.click(addSetBtn);

      expect(addSetMock).toHaveBeenCalledWith('we_1');
    });

    it('calls onRemoveSet when remove set button is clicked', () => {
      const onRemoveSet = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onRemoveSet={onRemoveSet} />);

      const removeSetBtn = screen.getByLabelText('Remove set 1');
      fireEvent.click(removeSetBtn);

      expect(onRemoveSet).toHaveBeenCalledWith('we_1', 'set_1');
    });

    it('calls onRemoveExercise when "Remove Exercise" button is clicked', () => {
      const onRemoveExercise = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onRemoveExercise={onRemoveExercise} />);

      const removeExBtn = screen.getByLabelText('Remove exercise Bench Press');
      fireEvent.click(removeExBtn);

      expect(onRemoveExercise).toHaveBeenCalledWith('we_1');
    });

    it('opens exercise picker modal and allows filtering and selecting an exercise', async () => {
      const onAddExercise = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onAddExercise={onAddExercise} />);

      // Open modal
      const addExBtn = screen.getByRole('button', { name: /^Add Exercise$/i });
      fireEvent.click(addExBtn);

      expect(screen.getByText('Add Exercise to Workout')).toBeInTheDocument();

      // Search for exercise by muscle group
      const searchInput = screen.getByLabelText('Search exercise');
      fireEvent.change(searchInput, { target: { value: 'Legs' } });

      // Click select on filtered exercise
      const selectSquatBtn = screen.getByRole('button', { name: /Barbell Squat/i });
      fireEvent.click(selectSquatBtn);

      expect(onAddExercise).toHaveBeenCalledWith('ex_squat', 'Barbell Squat', undefined, 'Legs');
    });

    it('shows no matching exercises message when search query has no results', () => {
      render(<ActiveWorkoutView workout={mockWorkout} />);

      fireEvent.click(screen.getByRole('button', { name: /^Add Exercise$/i }));

      const searchInput = screen.getByLabelText('Search exercise');
      fireEvent.change(searchInput, { target: { value: 'NonExistentExercise123' } });

      expect(screen.getByText('No matching exercises found.')).toBeInTheDocument();
    });

    it('allows adding a custom exercise from modal', async () => {
      const onAddExercise = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onAddExercise={onAddExercise} />);

      fireEvent.click(screen.getByRole('button', { name: /^Add Exercise$/i }));

      const customInput = screen.getByLabelText('Custom exercise name');
      fireEvent.change(customInput, { target: { value: 'Incline Cable Fly' } });

      const addCustomBtn = screen.getByRole('button', { name: 'Add' });
      fireEvent.click(addCustomBtn);

      expect(onAddExercise).toHaveBeenCalledWith(
        expect.stringMatching(/^custom_\d+/),
        'Incline Cable Fly',
        undefined,
        undefined
      );
    });

    it('uses store addExercise and addSet when selecting exercise without prop handler', async () => {
      const addExerciseMock = jest.fn();
      const addSetMock = jest.fn();
      useWorkoutStore.setState({ addExercise: addExerciseMock, addSet: addSetMock });

      render(<ActiveWorkoutView workout={mockWorkout} />);

      fireEvent.click(screen.getByRole('button', { name: /^Add Exercise$/i }));

      const selectBtn = screen.getByRole('button', { name: /Deadlift/i });
      fireEvent.click(selectBtn);

      expect(addExerciseMock).toHaveBeenCalledWith(
        expect.stringMatching(/^we_\d+_/),
        'ex_deadlift',
        'Deadlift',
        undefined,
        'Back'
      );
      expect(addSetMock).toHaveBeenCalledWith(expect.stringMatching(/^we_\d+_/));
    });
  });

  describe('Finishing and Discarding Workout', () => {
    it('calls onFinish prop when Finish Workout button is clicked', async () => {
      const onFinish = jest.fn().mockResolvedValue(undefined);
      render(<ActiveWorkoutView workout={mockWorkout} onFinish={onFinish} />);

      const finishBtn = screen.getByRole('button', { name: /Finish workout/i });
      fireEvent.click(finishBtn);

      await waitFor(() => {
        expect(onFinish).toHaveBeenCalledTimes(1);
      });
    });

    it('calls store finishWorkout when Finish Workout is clicked without prop', async () => {
      const finishWorkoutMock = jest.fn();
      useWorkoutStore.setState({ finishWorkout: finishWorkoutMock });

      render(<ActiveWorkoutView workout={mockWorkout} />);

      const finishBtn = screen.getByRole('button', { name: /Finish workout/i });
      fireEvent.click(finishBtn);

      await waitFor(() => {
        expect(finishWorkoutMock).toHaveBeenCalledTimes(1);
      });
    });

    it('opens modal on Discard click and triggers onDiscard upon confirmation', () => {
      const onDiscard = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onDiscard={onDiscard} />);

      const discardBtn = screen.getByRole('button', { name: /Discard workout/i });
      fireEvent.click(discardBtn);

      expect(screen.getByText('Discard Workout?')).toBeInTheDocument();

      const confirmBtn = screen.getByRole('button', { name: /Confirm Discard/i });
      fireEvent.click(confirmBtn);

      expect(onDiscard).toHaveBeenCalledTimes(1);
    });

    it('closes discard modal when Cancel is clicked without discarding', () => {
      const onDiscard = jest.fn();
      render(<ActiveWorkoutView workout={mockWorkout} onDiscard={onDiscard} />);

      fireEvent.click(screen.getByRole('button', { name: /Discard workout/i }));
      expect(screen.getByText('Discard Workout?')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(screen.queryByText('Discard Workout?')).not.toBeInTheDocument();
      expect(onDiscard).not.toHaveBeenCalled();
    });

    it('triggers store discardWorkout upon confirming discard without prop', () => {
      const discardWorkoutMock = jest.fn();
      useWorkoutStore.setState({ discardWorkout: discardWorkoutMock });

      render(<ActiveWorkoutView workout={mockWorkout} />);

      fireEvent.click(screen.getByRole('button', { name: /Discard workout/i }));
      fireEvent.click(screen.getByRole('button', { name: /Confirm Discard/i }));

      expect(discardWorkoutMock).toHaveBeenCalledTimes(1);
    });
  });

  describe('Notes and Custom Props', () => {
    it('allows typing in workout notes textarea', () => {
      render(<ActiveWorkoutView workout={mockWorkout} />);

      const notesInput = screen.getByLabelText('Workout Notes') as HTMLTextAreaElement;
      fireEvent.change(notesInput, { target: { value: 'Felt strong on bench today!' } });

      expect(notesInput.value).toBe('Felt strong on bench today!');
    });

    it('accepts custom availableExercises list', () => {
      const customAvailable = [
        { id: 'ex_c1', name: 'Zottman Curl', muscleGroup: 'Arms' }
      ];

      render(<ActiveWorkoutView workout={mockWorkout} availableExercises={customAvailable} />);

      fireEvent.click(screen.getByRole('button', { name: /^Add Exercise$/i }));

      expect(screen.getByText('Zottman Curl')).toBeInTheDocument();
      expect(screen.queryByText('Barbell Squat')).not.toBeInTheDocument();
    });
  });

  describe('Read-Only Mode', () => {
    it('hides action buttons and disables inputs when isReadOnly is true', () => {
      render(<ActiveWorkoutView workout={mockWorkout} isReadOnly={true} />);

      // Action buttons should not be rendered
      expect(screen.queryByRole('button', { name: /Discard workout/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Finish workout/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /^Add Exercise$/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Remove exercise/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Complete set/i })).not.toBeInTheDocument();

      // Inputs should be disabled
      const weightInput = screen.getByLabelText('Weight for set 1');
      expect(weightInput).toBeDisabled();

      const notesArea = screen.getByLabelText('Workout Notes');
      expect(notesArea).toBeDisabled();
    });
  });

  describe('Express Super-Set Workout Mode', () => {
    it('renders Express Super-Set badge and grouped cards when exercises have superSetGroupId', () => {
      render(<ActiveWorkoutView workout={mockSuperSetWorkout} />);

      expect(screen.getByTestId('express-superset-mode-badge')).toBeInTheDocument();
      expect(screen.getByText('⚡ Express Super-Set Mode')).toBeInTheDocument();

      const superSetCard = screen.getByTestId('superset-card');
      expect(superSetCard).toBeInTheDocument();
      expect(screen.getByTestId('superset-badge')).toHaveTextContent('Express Super-Set Group');
      expect(screen.getByText('Station: CABLE')).toBeInTheDocument();
      expect(screen.getByText('Cable Chest Fly')).toBeInTheDocument();
      expect(screen.getByText('Seated Cable Row')).toBeInTheDocument();
    });

    it('triggers streamlined rest timer (45s) when logging a set in a Super-Set exercise', () => {
      const updateSetMock = jest.fn();
      const startRestTimerMock = jest.fn();
      useWorkoutStore.setState({ updateSet: updateSetMock, startRestTimer: startRestTimerMock });

      render(<ActiveWorkoutView workout={mockSuperSetWorkout} />);

      const logBtns = screen.getAllByLabelText('Complete set 1');
      fireEvent.click(logBtns[0]);

      expect(updateSetMock).toHaveBeenCalledWith('we_ss_1', 'set_ss_1', { completed: true });
      expect(startRestTimerMock).toHaveBeenCalledWith(45);
    });
  });
});
