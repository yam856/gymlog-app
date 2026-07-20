/**
 * Toast — Design System primitive (Phase 0.5).
 *
 * Lightweight, self-contained toast notification system backed by a tiny
 * Zustand store (local to this component — NOT part of the global workout
 * state, per the Phase 0.2 "one store per bounded domain" rule).
 *
 * Usage:
 *   import { useToast, ToastContainer } from '@/components/ui/Toast';
 *   const { showToast } = useToast();
 *   showToast({ message: 'Set saved', variant: 'success' });
 *
 * Mount <ToastContainer /> once near the root layout.
 *
 * Props (ToastContainer):
 * | Prop | Type | Default | Description |
 * |---|---|---|---|
 * | position | 'top-right' \| 'bottom-center' | 'bottom-center' | Placement on screen |
 */
'use client';

import { create } from 'zustand';
import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastState {
  toasts: ToastItem[];
  showToast: (input: { message: string; variant?: ToastVariant; durationMs?: number }) => void;
  dismissToast: (id: string) => void;
}

export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  showToast: ({ message, variant = 'info', durationMs = 3500 }) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    set({ toasts: [...get().toasts, { id, message, variant }] });
    setTimeout(() => get().dismissToast(id), durationMs);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((toast) => toast.id !== id) })
}));

const VARIANT_CLASSES: Record<ToastVariant, string> = {
  success: 'bg-green-600 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-gray-900 text-white'
};

export interface ToastContainerProps {
  position?: 'top-right' | 'bottom-center';
}

export function ToastContainer({ position = 'bottom-center' }: ToastContainerProps) {
  const toasts = useToast((state) => state.toasts);
  const dismissToast = useToast((state) => state.dismissToast);

  const positionClasses =
    position === 'top-right' ? 'top-4 right-4 items-end' : 'bottom-4 left-1/2 -translate-x-1/2 items-center';

  return (
    <div className={cn('fixed z-50 flex flex-col gap-2', positionClasses)} aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          onClick={() => dismissToast(toast.id)}
          className={cn(
            'cursor-pointer rounded-lg px-4 py-2 text-sm shadow-lg min-w-[200px] text-center',
            VARIANT_CLASSES[toast.variant]
          )}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
