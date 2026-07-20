/**
 * Modal - Design System primitive (Phase 0.5).
 *
 * Props:
 * | Prop      | Type          | Default | Description                              |
 * |-----------|---------------|---------|-------------------------------------------|
 * | isOpen    | boolean       | -       | Controls visibility                       |
 * | onClose   | () => void    | -       | Called on backdrop click / Escape key     |
 * | title     | string        | -       | Optional heading rendered in modal header |
 * | children  | ReactNode     | -       | Modal body content                        |
 *
 * Accessibility: focus trapping is out of scope for v0; Escape-to-close and
 * `aria-modal` / `role="dialog"` are implemented as a baseline.
 */
'use client';

import { ReactNode, useEffect } from 'react';
import { cn } from '@/lib/utils';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className={cn(
          'w-full max-w-md rounded-xl bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto',
          className
        )}
      >
        {title && (
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              &times;
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
