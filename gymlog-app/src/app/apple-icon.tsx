/**
 * apple-touch-icon (Feature 7). Next auto-injects
 * <link rel="apple-touch-icon"> for iOS "Add to Home Screen". Generated as a
 * PNG from the shared brand badge via next/og — no image tooling/deps needed.
 */
import { ImageResponse } from 'next/og';
import { brandBadgeDataUri } from '@/lib/brand';

export const runtime = 'edge';
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={brandBadgeDataUri()} width={size.width} height={size.height} alt="Yam" />
      </div>
    ),
    { ...size }
  );
}
