/**
 * EmptyState - Design System primitive (Phase 4.2 empty states).
 *
 * Props:
 * | Prop        | Type       | Default | Description                        |
 * |-------------|------------|---------|-------------------------------------|
 * | title       | string     | -       | Primary empty-state message         |
 * | description | string     | -       | Secondary supporting text           |
 * | action      | ReactNode  | -       | Optional CTA (e.g. a Button)        |
 * | icon        | ReactNode  | -       | Optional icon/illustration          |
 */
import { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}

export function EmptyState({ title, description, action, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gray-300 p-8 text-center">
      {icon && <div className="text-gray-400">{icon}</div>}
      <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      {description && <p className="max-w-sm text-sm text-gray-500">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps extends Omit<EmptyStateProps, 'title'> {
  title?: string;
}

export function ErrorState({ title = 'Something went wrong', description, action }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-red-50 p-8 text-center">
      <h3 className="text-base font-semibold text-red-800">{title}</h3>
      {description && <p className="max-w-sm text-sm text-red-600">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
