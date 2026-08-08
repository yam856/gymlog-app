/**
 * Card — Design System primitive (Phase 0.5).
 *
 * Props:
 * | Prop      | Type                             | Default | Description                        |
 * |-----------|-----------------------------------|---------|-------------------------------------|
 * | padding   | 'none' \| 'sm' \| 'md' \| 'lg'    | 'md'    | Internal padding                   |
 * | interactive| boolean                         | false   | Adds hover/active affordance       |
 * | ...rest   | HTMLAttributes<HTMLDivElement>    | —       | All native div props               |
 */
import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const PADDING_CLASSES: Record<NonNullable<CardProps['padding']>, string> = {
  none: 'p-0',
  sm: 'p-3',
  md: 'p-4 sm:p-6',
  lg: 'p-6 sm:p-8'
};

export function Card({ padding = 'md', interactive = false, className, children, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-gray-200 bg-white shadow-sm',
        PADDING_CLASSES[padding],
        interactive && 'transition-shadow hover:shadow-md cursor-pointer',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('mb-3 flex items-center justify-between', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-lg font-semibold text-gray-900', className)} {...rest}>
      {children}
    </h3>
  );
}

export function CardDescription({ className, children, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-sm text-gray-500', className)} {...rest}>
      {children}
    </p>
  );
}
