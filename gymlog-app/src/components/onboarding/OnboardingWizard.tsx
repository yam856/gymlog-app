import React, { useState } from 'react';
import type { WorkoutSplit } from '@/types/user';
import { Button } from '@/components/ui/Button';

export interface OnboardingWizardProps {
  initialValues?: {
    height?: number;
    weight?: number;
    daysPerWeek?: number;
    fitnessGoal?: string;
    workoutSplit?: WorkoutSplit;
  };
  onComplete?: (preferences: {
    height: number;
    weight: number;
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
  const [height, setHeight] = useState<number>(initialValues?.height ?? 175);
  const [weight, setWeight] = useState<number>(initialValues?.weight ?? 70);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(initialValues?.daysPerWeek ?? 3);
  const [fitnessGoal, setFitnessGoal] = useState<string>(
    initialValues?.fitnessGoal ?? GOAL_OPTIONS[0] ?? ''
  );
  const [customGoal, setCustomGoal] = useState<string>('');
  const [workoutSplit, setWorkoutSplit] = useState<WorkoutSplit>(
    initialValues?.workoutSplit ?? 'UPPER_LOWER'
  );
  const [isUserSplitSelected, setIsUserSplitSelected] = useState<boolean>(
    Boolean(initialValues?.workoutSplit)
  );
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const getAiRecommendation = (days: number, goal: string, h: number, w: number): { split: WorkoutSplit; reason: string } => {
    if (days <= 2) {
      return {
        split: 'FULL_BODY',
        reason: `At ${days} day${days > 1 ? 's' : ''}/week for a ${w}kg frame, Full Body ensures each major muscle group is stimulated frequently enough for growth.`,
      };
    }
    if (days === 3) {
      if (goal.toLowerCase().includes('fat loss') || goal.toLowerCase().includes('toning')) {
        return {
          split: 'FULL_BODY',
          reason: `3 days/week focused on ${goal} works best with High-Energy Full Body sessions to maximize metabolism and overall body conditioning.`,
        };
      }
      return {
        split: 'UPPER_LOWER',
        reason: `3 days/week with an Upper/Lower split provides optimal progressive overload and recovery for a ${h}cm athlete.`,
      };
    }
    if (days === 4) {
      return {
        split: 'UPPER_LOWER',
        reason: `4 days/week is the ideal sweet spot for an Upper / Lower split, training each muscle group twice weekly with 48h recovery.`,
      };
    }
    return {
      split: 'PPL',
      reason: `At ${days} days/week, Push / Pull / Legs provides focused volume for hyper-targeting muscle groups without overlapping fatigue.`,
    };
  };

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
      height,
      weight,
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

  const activeGoal = fitnessGoal === 'Custom' ? customGoal : fitnessGoal;
  const aiRecommendation = getAiRecommendation(daysPerWeek, activeGoal, height, weight);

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

      {/* Step 1: Body Metrics & Frequency */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-100">
              Your Body Metrics &amp; Schedule
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              Provide your stats to help customize AI split recommendations.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-slate-800/60 p-4 rounded-lg border border-slate-700/60">
            <div>
              <label htmlFor="height-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Height (cm)
              </label>
              <input
                id="height-input"
                type="number"
                min={100}
                max={250}
                value={height}
                onChange={(e) => setHeight(Number(e.target.value) || 0)}
                className="w-full p-2.5 rounded-md bg-slate-900 border border-slate-700 text-white font-semibold text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label htmlFor="weight-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Weight (kg)
              </label>
              <input
                id="weight-input"
                type="number"
                min={30}
                max={300}
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value) || 0)}
                className="w-full p-2.5 rounded-md bg-slate-900 border border-slate-700 text-white font-semibold text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-md font-semibold text-slate-200">
              How many days per week do you plan to train?
            </h4>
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

      {/* Step 3: Preferred Split & AI Recommendation */}
      {step === 3 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-100">
            Select your preferred Workout Split
          </h3>
          <p className="text-sm text-slate-400">
            Choose how you want your workouts structured.
          </p>

          {/* AI Recommendation Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/80 via-blue-950/60 to-slate-900 border border-blue-500/40 shadow-inner">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-lg">🤖</span>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                AI Recommendation Analysis
              </span>
            </div>
            <p className="text-sm text-slate-200 font-medium">
              {aiRecommendation.reason}
            </p>
          </div>

          <div className="space-y-3 my-4">
            {SPLIT_OPTIONS.map((option) => {
              const isSuggested =
                (daysPerWeek === 3 || daysPerWeek === 4) && option.id === 'UPPER_LOWER';
              const isAiRecommended = option.id === aiRecommendation.split;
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-base">{option.title}</span>
                      {isAiRecommended && (
                        <span className="bg-indigo-500/20 text-indigo-300 text-xs px-2 py-0.5 rounded border border-indigo-500/30 font-medium">
                          AI Recommended
                        </span>
                      )}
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
