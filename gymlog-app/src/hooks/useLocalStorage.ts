/**
 * useLocalStorage - generic typed localStorage-backed state hook.
 * Note: the active workout draft uses Zustand's `persist` middleware
 * directly (see `src/store/workoutStore.ts`) rather than this hook, per
 * the single-global-state-pattern rule. This hook remains available for
 * non-global, component-scoped persisted preferences (e.g. last-used unit).
 */
'use client';

import { useCallback, useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) setStoredValue(JSON.parse(item) as T);
    } catch {
      // ignore corrupted storage
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const setValue = useCallback(
    (value: T) => {
      setStoredValue(value);
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // ignore write failures (e.g. storage full, private mode)
      }
    },
    [key]
  );

  return [storedValue, setValue];
}
