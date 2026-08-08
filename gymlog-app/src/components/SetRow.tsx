'use client';

import React from 'react';
import { useWorkoutStore } from '@/store/workoutStore';

export interface SetData {
  id: string;
  setNumber?: number;
  weight: number | null;
  reps: number | null;
  completed: boolean;
  type?: 'normal' | 'warmup' | 'drop' | 'failure';
  unit?: string;
}

export interface SetRowProps {
  exerciseId: string;
  set: SetData;
  setIndex?: number;
  defaultRestSeconds?: number;
}

export const SetRow: React.FC<SetRowProps> = ({
  exerciseId,
  set,
  setIndex = 0,
  defaultRestSeconds = 90,
}) => {
  const updateSet = useWorkoutStore((state) => state.updateSet);
  const removeSet = useWorkoutStore((state) => state.removeSet);
  const startRestTimer = useWorkoutStore((state) => state.startRestTimer);

  const setNum = set.setNumber ?? (setIndex + 1);

  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value === '' ? null : Number(e.target.value);
    updateSet(exerciseId, set.id, { weight: val });
  };

  const handleRepsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value === '' ? null : Number(e.target.value);
    updateSet(exerciseId, set.id, { reps: val });
  };

  const toggleComplete = () => {
    const nextCompletedState = !set.completed;
    updateSet(exerciseId, set.id, { completed: nextCompletedState });

    if (nextCompletedState) {
      startRestTimer(defaultRestSeconds);
    }
  };

  const handleTypeClick = () => {
    const types: ('normal' | 'warmup' | 'drop' | 'failure')[] = ['normal', 'warmup', 'drop', 'failure'];
    const current = set.type || 'normal';
    const currentIndex = types.indexOf(current);
    const nextType = types[(currentIndex + 1) % types.length];
    updateSet(exerciseId, set.id, { type: nextType });
  };

  const renderSetLabel = () => {
    switch (set.type) {
      case 'warmup':
        return 'W';
      case 'drop':
        return 'D';
      case 'failure':
        return 'F';
      default:
        return String(setNum);
    }
  };

  return (
    <div
      className={`flex items-center justify-between gap-2 p-2 rounded-xl border transition-colors ${
        set.completed
          ? 'bg-emerald-950/20 border-emerald-800/40'
          : 'bg-slate-900/60 border-slate-800'
      }`}
    >
      <button
        type="button"
        onClick={handleTypeClick}
        aria-label="סוג סט"
        className="w-8 h-8 flex items-center justify-center font-bold text-xs rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
      >
        {renderSetLabel()}
      </button>

      <div className="flex-1 flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 focus-within:border-emerald-500">
        <input
          type="number"
          aria-label="משקל בקילוגרם"
          value={set.weight ?? ''}
          onChange={handleWeightChange}
          placeholder="0"
          className="w-full bg-transparent text-center text-sm font-semibold text-white focus:outline-none"
        />
        <span className="text-xs text-slate-500">{set.unit ?? 'kg'}</span>
      </div>

      <div className="flex-1 flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800 focus-within:border-emerald-500">
        <input
          type="number"
          aria-label="מספר חזרות"
          value={set.reps ?? ''}
          onChange={handleRepsChange}
          placeholder="0"
          className="w-full bg-transparent text-center text-sm font-semibold text-white focus:outline-none"
        />
        <span className="text-xs text-slate-500">reps</span>
      </div>

      <button
        type="button"
        onClick={toggleComplete}
        aria-label="סמן סט כהושלם"
        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
          set.completed
            ? 'bg-emerald-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
            : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
        }`}
      >
        ✓
      </button>

      <button
        type="button"
        onClick={() => removeSet(exerciseId, set.id)}
        aria-label="מחק סט"
        className="w-7 h-7 flex items-center justify-center text-xs text-slate-500 hover:text-red-400 transition-colors"
      >
        ✕
      </button>
    </div>
  );
};
