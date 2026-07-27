/**
 * RestTimer - optional per-set countdown timer (Task 2.5). Starts on set
 * completion, configurable duration, dismissible. Built on the generic
 * `useTimer` hook so it stays decoupled from the global workout store.
 *
 * Feature 1 (notes.txt): 90s default baseline, +/-30s live adjustment, and an
 * audio chime + visual flash when the timer reaches 00:00. Audio uses the Web
 * Audio API (no dependency) and is unlocked on the user gesture that starts the
 * timer so it works on mobile web browsers, which block un-gestured playback.
 */
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui';
import { useTimer } from '@/hooks';
import { formatDuration } from '@/lib/utils';

export interface RestTimerProps {
  defaultDurationSeconds?: number;
  autoStart?: boolean;
  onDismiss?: () => void;
}

const PRESETS = [30, 60, 90, 120];
const ADJUST_STEP = 30;

export function RestTimer({ defaultDurationSeconds = 90, autoStart = false, onDismiss }: RestTimerProps) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const [justCompleted, setJustCompleted] = useState(false);
  const completeResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Lazily create (and resume) the AudioContext. Must be invoked from within a
   * user gesture on mobile Safari/Chrome, otherwise playback is blocked.
   */
  const ensureAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    if (!audioContextRef.current) {
      const Ctx = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      audioContextRef.current = new Ctx();
    }
    if (audioContextRef.current.state === 'suspended') {
      void audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  /** Play a short, subtle two-tone chime. */
  const playChime = useCallback(() => {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    // Gentle attack/decay envelope so it reads as a soft chime, not a beep.
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.15, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);

    [880, 1320].forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, now + index * 0.15);
      osc.connect(gain);
      osc.start(now + index * 0.15);
      osc.stop(now + 0.6);
    });
  }, [ensureAudioContext]);

  const { remainingSeconds, isRunning, start, pause, resume, reset, adjust } = useTimer({
    onComplete: () => {
      playChime();
      if (typeof window !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(200);
      }
      setJustCompleted(true);
      if (completeResetRef.current) clearTimeout(completeResetRef.current);
      completeResetRef.current = setTimeout(() => setJustCompleted(false), 4000);
    }
  });

  const startTimer = useCallback(
    (durationSeconds: number) => {
      setJustCompleted(false);
      ensureAudioContext(); // unlock audio within this user gesture
      start(durationSeconds);
    },
    [ensureAudioContext, start]
  );

  useEffect(() => {
    if (autoStart) startTimer(defaultDurationSeconds);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart]);

  useEffect(() => {
    return () => {
      if (completeResetRef.current) clearTimeout(completeResetRef.current);
      void audioContextRef.current?.close();
    };
  }, []);

  const isIdle = remainingSeconds === 0 && !isRunning;

  const containerClass = justCompleted
    ? 'border-green-400 bg-green-50 animate-pulse'
    : 'border-gray-200 bg-gray-50';

  return (
    <div className={`flex flex-wrap items-center gap-3 rounded-lg border p-3 transition-colors ${containerClass}`}>
      <span
        className={`text-lg font-mono font-semibold ${justCompleted ? 'text-green-700' : 'text-gray-900'}`}
        aria-live="polite"
      >
        {justCompleted ? 'Rest complete!' : formatDuration(remainingSeconds)}
      </span>

      {isIdle ? (
        <div className="flex items-center gap-2">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              onClick={() => startTimer(preset)}
              className="rounded-md border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
            >
              {preset}s
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <button
            onClick={() => adjust(-ADJUST_STEP)}
            disabled={remainingSeconds <= 0}
            aria-label="Subtract 30 seconds"
            className="rounded-md border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            &minus;30s
          </button>
          <button
            onClick={() => adjust(ADJUST_STEP)}
            aria-label="Add 30 seconds"
            className="rounded-md border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100"
          >
            +30s
          </button>
          <Button size="sm" variant="secondary" onClick={isRunning ? pause : resume}>
            {isRunning ? 'Pause' : 'Resume'}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              reset();
              setJustCompleted(false);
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
