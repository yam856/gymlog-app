/**
 * Shell - the authenticated app frame: Navbar + main content area + mobile
 * BottomNav, with safe bottom padding so content never sits under the tab
 * bar on mobile.
 */
import { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { BottomNav } from './BottomNav';

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-6 pb-20 sm:pb-6">{children}</main>
      <BottomNav />
    </div>
  );
}
