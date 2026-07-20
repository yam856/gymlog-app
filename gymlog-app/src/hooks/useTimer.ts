/**
 * useTimer - generic countdown timer hook, used by the Rest Timer component
 * (Phase 2.5). Decoupled from the workout store so it can be reused
 * elsewhere (e.g. a future workout-duration stopwatch).
 */
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseTimerOptions {
  onComplete?: () => void;
}

export interface UseTimerResult {
  remainingSeconds: number;
  isRunning: boolean;
  start: (durationSeconds: number) => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
}

export function useTimer(options?: UseTimerOptions): UseTimerResult {
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(options?.onComplete);
  onCompleteRef.current = options?.onComplete;

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          onCompleteRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const start = useCallback((durationSeconds: number) => {
    setRemainingSeconds(durationSeconds);
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => setIsRunning(false), []);
  const resume = useCallback(() => setIsRunning((prev) => (remainingSeconds > 0 ? true : prev)), [remainingSeconds]);
  const reset = useCallback(() => {
    setIsRunning(false);
    setRemainingSeconds(0);
  }, []);

  return { remainingSeconds, isRunning, start, pause, resume, reset };
}
