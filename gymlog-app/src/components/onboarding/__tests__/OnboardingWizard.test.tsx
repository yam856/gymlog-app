import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { OnboardingWizard } from '../OnboardingWizard';

// Mock fetch
global.fetch = jest.fn();

describe('OnboardingWizard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders Step 1 initially with default days per week selection', () => {
    render(<OnboardingWizard />);

    expect(screen.getByText('Set Up Your Workout Profile')).toBeInTheDocument();
    expect(
      screen.getByText('How many days per week do you plan to train?')
    ).toBeInTheDocument();
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument();
  });

  it('automatically suggests UPPER_LOWER when selecting 3 or 4 days per week', async () => {
    render(<OnboardingWizard />);

    // Select 4 days
    const day4Btn = screen.getByRole('button', { name: '4 Days' });
    fireEvent.click(day4Btn);

    // Verify suggestion notice appears
    expect(
      screen.getByText(/works best with an/i)
    ).toBeInTheDocument();

    // Go to Step 2
    fireEvent.click(screen.getByRole('button', { name: 'Next Step' }));

    // Go to Step 3
    fireEvent.click(screen.getByRole('button', { name: 'Next Step' }));

    // Step 3 shows Upper / Lower with suggested badge
    expect(screen.getByText('Suggested for 4 days/week')).toBeInTheDocument();
  });

  it('allows user to change fitness goal and custom goal in Step 2', async () => {
    render(<OnboardingWizard />);

    // Step 1 -> Step 2
    fireEvent.click(screen.getByRole('button', { name: 'Next Step' }));

    expect(screen.getByText('What is your primary fitness goal?')).toBeInTheDocument();

    // Select Fat Loss & Toning
    const fatLossBtn = screen.getByRole('button', { name: 'Fat Loss & Toning' });
    fireEvent.click(fatLossBtn);

    // Select Custom Goal
    const customBtn = screen.getByRole('button', { name: 'Custom Goal...' });
    fireEvent.click(customBtn);

    const customInput = screen.getByPlaceholderText('Enter your specific goal...');
    expect(customInput).toBeInTheDocument();
    fireEvent.change(customInput, { target: { value: 'Marathon training' } });

    expect(customInput).toHaveValue('Marathon training');
  });

  it('submits preferences successfully to /api/user/preferences', async () => {
    const handleComplete = jest.fn();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Preferences updated successfully' }),
    });

    render(<OnboardingWizard onComplete={handleComplete} />);

    // Step 1: Select 3 Days
    fireEvent.click(screen.getByRole('button', { name: '3 Days' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next Step' }));

    // Step 2: Select General Fitness
    fireEvent.click(screen.getByRole('button', { name: 'General Fitness' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next Step' }));

    // Step 3: Click Save Preferences
    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/user/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          height: 175,
          weight: 70,
          daysPerWeek: 3,
          fitnessGoal: 'General Fitness',
          workoutSplit: 'UPPER_LOWER',
        }),
      });
      expect(handleComplete).toHaveBeenCalledWith({
        height: 175,
        weight: 70,
        daysPerWeek: 3,
        fitnessGoal: 'General Fitness',
        workoutSplit: 'UPPER_LOWER',
      });
    });
  });

  it('displays error message on submission failure', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Failed to update preferences' }),
    });

    render(<OnboardingWizard />);

    // Navigate to step 3 and submit
    fireEvent.click(screen.getByRole('button', { name: 'Next Step' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next Step' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    await waitFor(() => {
      expect(screen.getByText('Failed to update preferences')).toBeInTheDocument();
    });
  });

  it('supports skip action when onSkip prop is provided', () => {
    const handleSkip = jest.fn();
    render(<OnboardingWizard onSkip={handleSkip} />);

    const skipBtn = screen.getByRole('button', { name: 'Skip for now' });
    fireEvent.click(skipBtn);

    expect(handleSkip).toHaveBeenCalledTimes(1);
  });
});
