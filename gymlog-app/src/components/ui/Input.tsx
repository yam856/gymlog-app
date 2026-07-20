/**
 * Input — Design System primitive (Phase 0.5).
 *
 * Props:
 * | Prop        | Type                                     | Default | Description                             |
 * |-------------|-------------------------------------------|---------|-----------------------------------------|
 * | label       | string                                    | —       | Visible label, auto-linked via htmlFor  |
 * | error       | string                                    | —       | Error message; also sets aria-invalid   |
 * | helperText  | string                                    | —       | Helper text shown when no error present |
 * | ...rest     | InputHTMLAttributes<HTMLInputElement>     | —       | All native input props                 |
 */
import { InputHTMLAttributes, forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className, id, ...rest }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const describedById = error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined;

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
            {label}
          </label>
        )}
        <input
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={describedById}
          className={cn(
            'w-full rounded-lg border px-3 py-2 text-base text-gray-900 placeholder:text-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
            'disabled:bg-gray-50 disabled:text-gray-400',
            error ? 'border-red-500' : 'border-gray-300',
            className
          )}
          {...rest}
        />
        {error ? (
          <p id={`${inputId}-error`} className="text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : helperText ? (
          <p id={`${inputId}-helper`} className="text-sm text-gray-500">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
