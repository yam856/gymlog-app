/**
 * PWA manifest icon 192x192 (Feature 7). Route handler returns a PNG generated
 * from the shared brand badge via next/og, so the manifest can reference a
 * stable /icons/icon-192.png URL without shipping any binary assets.
 */
import { ImageResponse } from 'next/og';
import { brandBadgeDataUri } from '@/lib/brand';

export const runtime = 'edge';

const SIZE = 192;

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
