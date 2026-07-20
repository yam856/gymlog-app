/**
 * useDebouncedValue - returns a debounced copy of `value`, updated only
 * after `delayMs` of no changes. Used by the Exercise Library search input
 * (Phase 1.2) to avoid firing a network request on every keystroke.
 */
'use client';

import { useEffect, useState } from 'react';

export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timeoutId);
  }, [value, delayMs]);

  return debounced;
}
