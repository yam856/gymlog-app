'use client';

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, Button, Badge } from '@/components/ui';
import {
  WORKOUT_TEMPLATES,
  getAvailableTemplatesForSplit,
  recommendNextWorkout,
  type WorkoutTemplateKey,
  type WorkoutTemplate,
  type LoggedWorkoutHistoryItem,
  type WorkoutRecommendationResult
} from '@/lib/workoutGenerator';
import type { UserPreferences, WorkoutSplit } from '@/types/user';

export interface WorkoutSelectorProps {
  preferences?: Partial<UserPreferences> | null;
  recentWorkouts?: LoggedWorkoutHistoryItem[];
  onSelectTemplate?: (templateKey: WorkoutTemplateKey) => void;
  onStartWorkout?: (templateKey: WorkoutTemplateKey) => void;
  className?: string;
}

export function WorkoutSelector({
  preferences,
  recentWorkouts,
  onSelectTemplate,
  onStartWorkout,
  className = ''
}: WorkoutSelectorProps) {
  const [recommendationResult, setRecommendationResult] = useState<WorkoutRecommendationResult | null>(null);
  const [selectedKey, setSelectedKey] = useState<WorkoutTemplateKey>('UPPER_1');
  const [isLoading, setIsLoading] = useState(!preferences);

  useEffect(() => {
    if (preferences) {
      const res = recommendNextWorkout({ preferences, recentWorkouts: recentWorkouts ?? [] });
      setRecommendationResult(res);
      setSelectedKey(res.recommendedTemplate.key);
      setIsLoading(false);
    } else {
      // Fetch from API
      let isMounted = true;
      setIsLoading(true);

      fetch('/api/workouts/recommendation')
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch recommendation');
          return res.json();
        })
        .then((data) => {
          if (!isMounted) return;
          const userPrefs = data.preferences ?? { workoutSplit: 'UPPER_LOWER' };
          const res = recommendNextWorkout({
            preferences: userPrefs,
            recentWorkouts: recentWorkouts ?? []
          });
          setRecommendationResult(res);
          setSelectedKey(res.recommendedTemplate.key);
        })
        .catch(() => {
          if (!isMounted) return;
          const fallbackRes = recommendNextWorkout({
            preferences: { workoutSplit: 'UPPER_LOWER' },
            recentWorkouts: []
          });
          setRecommendationResult(fallbackRes);
          setSelectedKey(fallbackRes.recommendedTemplate.key);
        })
        .finally(() => {
          if (isMounted) setIsLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [preferences, recentWorkouts]);

  if (isLoading || !recommendationResult) {
    return (
      <Card className={`p-6 text-center ${className}`}>
        <p className="text-sm text-gray-500">Loading workout recommendations...</p>
      </Card>
    );
  }

  const { recommendedTemplate, rationale, availableTemplates, lastPerformedMap } = recommendationResult;
  const activeTemplate = WORKOUT_TEMPLATES[selectedKey] ?? recommendedTemplate;
  const isRecommendedActive = selectedKey === recommendedTemplate.key;

  const handleSelect = (key: WorkoutTemplateKey) => {
    setSelectedKey(key);
    if (onSelectTemplate) {
      onSelectTemplate(key);
    }
  };

  const handleStart = () => {
    if (onStartWorkout) {
      onStartWorkout(selectedKey);
    }
  };

  const formatLastDone = (isoDate: string | null) => {
    if (!isoDate) return 'Never completed';
    const daysAgo = Math.floor((Date.now() - new Date(isoDate).getTime()) / (1000 * 60 * 60 * 24));
    if (daysAgo === 0) return 'Done today';
    if (daysAgo === 1) return 'Done yesterday';
    return `Done ${daysAgo}d ago`;
  };

  return (
    <Card className={`space-y-6 ${className}`}>
      <CardHeader className="p-0">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Workout Launcher</CardTitle>
            <CardDescription>
              Select a workout template below. Your recommended option is highlighted based on history.
            </CardDescription>
          </div>
          <Badge variant="brand">Smart Recommendation</Badge>
        </div>
      </CardHeader>

      {/* Rationale Banner */}
      <div className="rounded-lg border border-brand-200 bg-brand-50 p-4 text-sm text-brand-900">
        <div className="flex items-center gap-2 font-medium text-brand-800 mb-1">
          <svg className="w-4 h-4 text-brand-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
          </svg>
          Smart Recommendation
        </div>
        <p className="text-brand-700">{rationale}</p>
      </div>

      {/* Quick Select Buttons */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
          Quick-Select Workout Options ({preferences?.workoutSplit ?? 'UPPER_LOWER'} Split)
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="quick-select-grid">
          {availableTemplates.map((template) => {
            const isRec = template.key === recommendedTemplate.key;
            const isSelected = template.key === selectedKey;
            const lastDoneText = formatLastDone(lastPerformedMap[template.key]);

            return (
              <button
                key={template.key}
                type="button"
                onClick={() => handleSelect(template.key)}
                className={`relative flex flex-col items-start justify-between rounded-lg border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-brand-600 bg-brand-50/50 ring-2 ring-brand-500'
                    : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }`}
                data-testid={`quick-select-${template.key}`}
              >
                {isRec && (
                  <span className="absolute -top-2 -right-1 rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white shadow-sm">
                    REC
                  </span>
                )}
                <div>
                  <span className="text-xs font-bold text-gray-500 uppercase block">{template.key}</span>
                  <span className="font-semibold text-gray-900 text-sm line-clamp-1">{template.name}</span>
                </div>
                <span className="mt-2 text-[11px] text-gray-400 font-medium">{lastDoneText}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Workout Details Preview */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-gray-900">{activeTemplate.name}</h3>
              {isRecommendedActive && <Badge variant="brand">Recommended</Badge>}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">{activeTemplate.focus}</p>
          </div>
          <Button onClick={handleStart} data-testid="start-selected-workout-btn">
            Start {activeTemplate.key}
          </Button>
        </div>

        <p className="text-sm text-gray-600">{activeTemplate.description}</p>

        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Target Movements ({activeTemplate.exerciseSlots.length} Exercises)
          </h4>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {activeTemplate.exerciseSlots.map((slot, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded bg-white px-2.5 py-1.5 text-xs border border-gray-200"
              >
                <span className="font-medium text-gray-800 capitalize">{slot.targetMuscle}</span>
                <span className="text-gray-400 font-mono text-[11px]">
                  {slot.preferredExerciseNames?.[0] ?? slot.category ?? 'Exercise'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
