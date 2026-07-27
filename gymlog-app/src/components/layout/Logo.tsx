/**
 * Logo (Feature 7) — the "Yam" brand: a dumbbell badge + wordmark, shown in the
 * app header/navigation. Presentational only (no link wrapper) so callers
 * control navigation. Renders the shared badge markup from `@/lib/brand` so the
 * header, favicon, and PWA icons stay visually identical.
 */
import { brandBadgeSvg } from '@/lib/brand';

export interface LogoMarkProps {
  /** Rendered size in px (square). Defaults to 28. */
  size?: number;
  className?: string;
}

export function LogoMark({ size = 28, className }: LogoMarkProps) {
  return (
    <span
      className={className}
      style={{ display: 'inline-flex', width: size, height: size }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: brandBadgeSvg() }}
    />
  );
}

export interface LogoProps {
  /** Hide the "Yam" wordmark and show only the badge. */
  markOnly?: boolean;
  size?: number;
  className?: string;
}

export function Logo({ markOnly = false, size = 28, className }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <LogoMark size={size} />
      {!markOnly && (
        <span className="text-lg font-extrabold tracking-tight text-brand-700">Yam</span>
      )}
    </span>
  );
}
