/**
 * Phase 0.3 — Server-side auth guard.
 *
 * Any request to a protected route group (`/dashboard`, `/workouts`,
 * `/exercises`, `/progress`) without a valid NextAuth session JWT is
 * redirected to `/login`. This runs at the edge, before any page/server
 * component code executes, so protected pages never need to re-implement
 * this check.
 */
import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';

export default withAuth(
  function middleware() {
    return NextResponse.next();
  },
  {
    pages: {
      signIn: '/login'
    }
  }
);

export const config = {
  matcher: ['/dashboard/:path*', '/workouts/:path*', '/exercises/:path*', '/progress/:path*']
};
