import type { Metadata, Viewport } from 'next';
import { Providers } from './providers';
import { ServiceWorkerRegistrar } from '@/components/pwa/ServiceWorkerRegistrar';
import { BRAND } from '@/lib/brand';
import '@/styles/globals.css';

// Next auto-injects <link> tags for manifest.ts, icon.svg, and apple-icon.tsx.
export const metadata: Metadata = {
  applicationName: 'Yam',
  title: 'Yam — Gym Log',
  description: 'Log workouts, track progress, hit new PRs.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Yam'
  }
};

export const viewport: Viewport = {
  themeColor: BRAND.primary,
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
        <ServiceWorkerRegistrar />
      </body>
    </html>
  );
}
