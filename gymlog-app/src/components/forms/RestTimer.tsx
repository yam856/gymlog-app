/**
 * RestTimer - optional per-set countdown timer (Task 2.5). Starts on set
 * completion, configurable duration, dismissible. Built on the generic
 * `useTimer` hook so it stays decoupled from the global workout store.
 */
'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui';
import { useTimer } from '@/hooks';
import { formatDuration } from '@/lib/utils';

export interface RestTimerProps {
  defaultDurationSeconds?: number;
  autoStart?: boolean;
  onDismiss?: () => void;
}

const PRESETS = [30, 60, 90, 120];

export function RestTimer({ defaultDurationSeconds = 60, autoStart = false, onDismiss }: RestTimerProps) {
  const { remainingSeconds, isRunning, start, pause, resume, reset } = useTimer({
    onComplete: () => {
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(200);
      }
    }
  });
  const [duration, setDuration] = useState(defaultDurationSeconds);

  useEffect(() => {
    if (autoStart) start(defaultDurationSeconds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  const isIdle = remainingSeconds === 0 && !isRunning;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <span className="text-lg font-mono font-semibold text-gray-900" aria-live="polite">
        {formatDuration(remainingSeconds)}
      </span>

      {isIdle ? (
        <div className="flex items-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              onClick={() => {
                setDuration(preset);
                start(preset);
              }}
              className="rounded-md border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
            >
              {preset}s
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" onClick={isRunning ? pause : resume}>
            {isRunning ? 'Pause' : 'Resume'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              reset();
              onDismiss?.();
            }}
          >
            Dismiss
          </Button>
        </div>
      )}
    </div>
  );
}
