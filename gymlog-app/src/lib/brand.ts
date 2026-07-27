/**
 * Brand assets (Feature 7) — single source of truth for the "Yam" logo.
 *
 * The badge is a rounded brand-gradient square holding a white dumbbell (the
 * fitness motif). The full "Yam" wordmark lives in the header <Logo>; the badge
 * alone is used wherever the mark must read at small/icon sizes (favicon, PWA
 * icons, apple-touch-icon).
 *
 * `brandBadgeSvg()` returns self-contained SVG markup (its own background), so
 * the exact same art is reused by the header (inline), the static favicon, and
 * the generated raster icons — no drift between surfaces.
 */

export const BRAND = {
  /** Wordmark / theme color. */
  primary: '#1157c4',
  /** Gradient stops for the badge background. */
  gradientStart: '#2f8bff',
  gradientEnd: '#1157c4',
  /** App background (matches globals.css body). */
  background: '#f9fafb'
} as const;

/** Self-contained square badge SVG (512 viewBox). `scalable` keeps width/height at 100%. */
export function brandBadgeSvg(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%" role="img" aria-label="Yam">
  <defs>
    <linearGradient id="yamBadgeGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${BRAND.gradientStart}"/>
      <stop offset="1" stop-color="${BRAND.gradientEnd}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#yamBadgeGrad)"/>
  <g transform="rotate(-24 256 256)" fill="#ffffff">
    <rect x="146" y="200" width="28" height="112" rx="12"/>
    <rect x="178" y="216" width="26" height="80" rx="10"/>
    <rect x="200" y="246" width="112" height="20" rx="10"/>
    <rect x="308" y="216" width="26" height="80" rx="10"/>
    <rect x="338" y="200" width="28" height="112" rx="12"/>
  </g>
</svg>`;
}

/** URL-encoded data URI of the badge, for embedding in a `next/og` ImageResponse `<img>` (edge-safe, no Buffer). */
export function brandBadgeDataUri(): string {
  return `data:image/svg+xml,${encodeURIComponent(brandBadgeSvg())}`;
}
