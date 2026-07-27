/**
 * Web App Manifest (Feature 7). Next serves this at /manifest.webmanifest and
 * auto-injects <link rel="manifest">. Together with the icons, apple-touch
 * icon, theme color, and service worker, this makes the app installable to a
 * mobile home screen as the standalone "Yam" app.
 */
import type { MetadataRoute } from 'next';
import { BRAND } from '@/lib/brand';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Yam — Gym Log',
    short_name: 'Yam',
    description: 'Log workouts, track progress, hit new PRs.',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: BRAND.background,
    theme_color: BRAND.primary,
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  };
}
