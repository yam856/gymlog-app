import React, { useState } from 'react';
import type { WorkoutSplit } from '@/types/user';
import { Button } from '@/components/ui/Button';

export interface OnboardingWizardProps {
  initialValues?: {
    daysPerWeek?: number;
    fitnessGoal?: string;
    workoutSplit?: WorkoutSplit;
  };
  onComplete?: (preferences: {
    daysPerWeek: number;
    fitnessGoal: string;
    workoutSplit: WorkoutSplit;
  }) => void;
  onSkip?: () => void;
}

const SPLIT_OPTIONS: Array<{
  id: WorkoutSplit;
  title: string;
  description: string;
  recommendedDays: string;
}> = [
  {
    id: 'UPPER_LOWER',
    title: 'Upper / Lower',
    description: 'Alternates upper body and lower body workouts. Highly effective for 3-4 days per week.',
    recommendedDays: '3-4 days/week',
  },
  {
    id: 'PUSH_PULL',
    title: 'Push / Pull',
    description: 'Divides exercises into pushing muscles and pulling muscles.',
    recommendedDays: '3-4 days/week',
  },
  {
    id: 'PPL',
    title: 'Push / Pull / Legs',
    description: 'Separates push, pull, and leg training sessions. Great for frequency.',
    recommendedDays: '3-6 days/week',
  },
  {
    id: 'FULL_BODY',
    title: 'Full Body',
    description: 'Trains all major muscle groups in every workout session.',
    recommendedDays: '2-3 days/week',
  },
];

const GOAL_OPTIONS = [
  'Build Muscle & Strength',
  'Fat Loss & Toning',
  'General Fitness',
  'Athletic Performance',
];

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  initialValues,
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState<number>(1);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(initialValues?.daysPerWeek ?? 3);
  const [fitnessGoal, setFitnessGoal] = useState<string>(initialValues?.fitnessGoal ?? GOAL_OPTIONS[0] ?? '');
  const [customGoal, setCustomGoal] = useState<string>('');
  const [workoutSplit, setWorkoutSplit] = useState<WorkoutSplit>(
    initialValues?.workoutSplit ?? 'UPPER_LOWER'
  );
  const [isUserSplitSelected, setIsUserSplitSelected] = useState<boolean>(
    Boolean(initialValues?.workoutSplit)
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleDaysChange = (days: number) => {
    setDaysPerWeek(days);
    if ((days === 3 || days === 4) && !isUserSplitSelected) {
      setWorkoutSplit('UPPER_LOWER');
    }
  };

  const handleSplitChange = (split: WorkoutSplit) => {
    setWorkoutSplit(split);
    setIsUserSplitSelected(true);
  };

  const handleNext = () => {
    if (step < 3) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    setError(null);

    const finalGoal = fitnessGoal === 'Custom' ? customGoal.trim() : fitnessGoal;
    const payload = {
      daysPerWeek,
      fitnessGoal: finalGoal || 'General Fitness',
      workoutSplit,
    };

    try {
      const response = await fetch('/api/user/preferences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to save preferences');
      }

      if (onComplete) {
        onComplete(payload);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-slate-900 text-white rounded-xl shadow-lg border border-slate-800">
      {/* Header & Steps progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold">Set Up Your Workout Profile</h2>
          <span className="text-sm text-slate-400">Step {step} of 3</span>
        </div>
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-full transition-all duration-300"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-900/50 border border-red-500 rounded-lg text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* Step 1: Days per week */}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-100">
            How many days per week do you plan to train?
          </h3>
          <p className="text-sm text-slate-400">
            Select your target weekly workout frequency.
          </p>

          <div className="grid grid-cols-7 gap-2 my-4">
            {[1, 2, 3, 4, 5, 6, 7].map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => handleDaysChange(days)}
                className={`py-3 px-2 rounded-lg font-bold border transition ${
                  daysPerWeek === days
                    ? 'bg-blue-600 border-blue-500 text-white shadow-lg'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {days} {days === 1 ? 'Day' : 'Days'}
              </button>
            ))}
          </div>

          {(daysPerWeek === 3 || daysPerWeek === 4) && (
            <div className="p-3 bg-blue-950/40 border border-blue-800 rounded-lg text-blue-300 text-xs flex items-center gap-2">
              <span className="font-semibold">💡 Recommendation:</span>
              <span>
                Training {daysPerWeek} days/week works best with an <strong>Upper / Lower</strong> split!
              </span>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Fitness Goal */}
      {step === 2 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-100">
            What is your primary fitness goal?
          </h3>
          <p className="text-sm text-slate-400">
            Choose a goal to customize your training plan.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 my-4">
            {GOAL_OPTIONS.map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => setFitnessGoal(goal)}
                className={`p-4 rounded-lg text-left border transition ${
                  fitnessGoal === goal
                    ? 'bg-blue-600 border-blue-500 text-white font-semibold shadow-md'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {goal}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFitnessGoal('Custom')}
              className={`p-4 rounded-lg text-left border transition ${
                fitnessGoal === 'Custom'
                  ? 'bg-blue-600 border-blue-500 text-white font-semibold shadow-md'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Custom Goal...
            </button>
          </div>

          {fitnessGoal === 'Custom' && (
            <div className="mt-2">
              <input
                type="text"
                placeholder="Enter your specific goal..."
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}
        </div>
      )}

      {/* Step 3: Preferred Split */}
      {step === 3 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-100">
            Select your preferred Workout Split
          </h3>
          <p className="text-sm text-slate-400">
            Choose how you want your workouts structured.
          </p>

          <div className="space-y-3 my-4">
            {SPLIT_OPTIONS.map((option) => {
              const isSuggested =
                (daysPerWeek === 3 || daysPerWeek === 4) && option.id === 'UPPER_LOWER';
              const isSelected = workoutSplit === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSplitChange(option.id)}
                  className={`w-full p-4 rounded-lg text-left border transition flex items-start justify-between ${
                    isSelected
                      ? 'bg-blue-600/20 border-blue-500 text-white ring-2 ring-blue-500'
                      : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  <div className="pr-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base">{option.title}</span>
                      {isSuggested && (
                        <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2 py-0.5 rounded border border-emerald-500/30 font-medium">
                          Suggested for {daysPerWeek} days/week
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 mt-1">{option.description}</p>
                  </div>
                  <span className="text-xs text-slate-400 whitespace-nowrap bg-slate-900/60 px-2.5 py-1 rounded border border-slate-700">
                    {option.recommendedDays}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="flex justify-between items-center pt-6 mt-6 border-t border-slate-800">
        <div>
          {step > 1 ? (
            <Button variant="secondary" onClick={handleBack} disabled={isSaving}>
              Back
            </Button>
          ) : onSkip ? (
            <Button variant="ghost" onClick={onSkip} disabled={isSaving}>
              Skip for now
            </Button>
          ) : null}
        </div>

        <div>
          {step < 3 ? (
            <Button variant="primary" onClick={handleNext}>
              Next Step
            </Button>
          ) : (
            <Button variant="primary" onClick={handleSubmit} isLoading={isSaving}>
              Save Preferences
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingWizard;
