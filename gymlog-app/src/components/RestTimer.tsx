'use client';

import React, { useEffect } from 'react';
import { useWorkoutStore } from '@/store/workoutStore';

export const RestTimer: React.FC = () => {
  const restTimer = useWorkoutStore((state) => state.restTimer);
  const tickRestTimer = useWorkoutStore((state) => state.tickRestTimer);
  const stopRestTimer = useWorkoutStore((state) => state.stopRestTimer);
  const startRestTimer = useWorkoutStore((state) => state.startRestTimer);

  // אנג'ן הטיימר - מקדם את הטיימר כל שנייה במידה והוא פעיל
  useEffect(() => {
    if (!restTimer.isRunning) return;

    const interval = setInterval(() => {
      tickRestTimer();
    }, 1000);

    return () => clearInterval(interval);
  }, [restTimer.isRunning, tickRestTimer]);

  if (!restTimer.isRunning && restTimer.remainingSeconds === 0) {
    return null; // לא מציגים את הטיימר כשאינו פעיל
  }

  // פורמט תצוגה של דקות ושניות (MM:SS)
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddExtraTime = () => {
    startRestTimer(restTimer.remainingSeconds + 30);
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 bg-slate-900 text-white px-5 py-3 rounded-full shadow-2xl border border-slate-700">
      <div className="flex flex-col">
        <span className="text-xs text-slate-400 font-medium">זמן מנוחה</span>
        <span className="text-xl font-mono font-bold tracking-wider text-emerald-400">
          {formatTime(restTimer.remainingSeconds)}
        </span>
      </div>

      <div className="flex items-center gap-2 border-r border-slate-700 pr-3">
        <button
          onClick={handleAddExtraTime}
          className="px-2.5 py-1 text-xs font-semibold bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-600"
          title="+30 שניות"
        >
          +30s
        </button>
        <button
          onClick={stopRestTimer}
          className="px-3 py-1 text-xs font-semibold bg-red-600/80 hover:bg-red-600 text-white rounded-lg transition-colors"
        >
          סיום
        </button>
      </div>
    </div>
  );
};