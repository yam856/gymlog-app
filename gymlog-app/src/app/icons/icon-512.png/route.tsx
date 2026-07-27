/**
 * PWA manifest icon 512x512 (Feature 7). See icon-192.png/route.tsx. Used for
 * both the standard "any" icon and the maskable icon in the manifest.
 */
import { ImageResponse } from 'next/og';
import { brandBadgeDataUri } from '@/lib/brand';

export const runtime = 'edge';

const SIZE = 512;

export function GET() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={brandBadgeDataUri()} width={SIZE} height={SIZE} alt="Yam" />
      </div>
    ),
    { width: SIZE, height: SIZE }
  );
}
