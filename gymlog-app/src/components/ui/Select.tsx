/**
 * Select - Design System primitive (Phase 0.5).
 *
 * Props:
 * | Prop    | Type                                    | Default | Description                    |
 * |---------|------------------------------------------|---------|---------------------------------|
 * | label   | string                                   | -       | Visible label                  |
 * | error   | string                                   | -       | Error message                  |
 * | options | { value: string; label: string }[]      | -       | Options rendered in the select |
 * | ...rest | SelectHTMLAttributes<HTMLSelectElement>  | -       | Native select props            |
 */
import { SelectHTMLAttributes, forwardRef, useId } from 'react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder, className, id, ...rest }, ref) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;

    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={selectId} className="text-sm font-medium text-gray-700">
            {label}
          </label>
        )}
        <select
          id={selectId}
          ref={ref}
          aria-invalid={Boolean(error)}
          className={cn(
            'w-full rounded-lg border px-3 py-2 text-base text-gray-900 bg-white',
            'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500',
            'disabled:bg-gray-50 disabled:text-gray-400',
            error ? 'border-red-500' : 'border-gray-300',
            className
          )}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled hidden>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
