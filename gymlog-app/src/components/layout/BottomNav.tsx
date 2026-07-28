/**
 * BottomNav - mobile-first bottom tab bar. Gym logging is predominantly a
 * mobile use-case (R7), so primary navigation lives at thumb-reach on small
 * screens and is hidden on larger viewports (Navbar takes over instead).
 */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/dashboard', label: 'Home' },
  { href: '/workouts', label: 'Workouts' },
  { href: '/exercises', label: 'Exercises' },
  { href: '/progress', label: 'Progress' }
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-gray-200 bg-white sm:hidden">
      {TABS.map((tab) => {
        const isActive = pathname?.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium',
              isActive ? 'text-brand-700' : 'text-gray-500'
            )}
          >
            <span
              className={cn('h-1.5 w-1.5 rounded-full', isActive ? 'bg-brand-600' : 'bg-transparent')}
              aria-hidden="true"
            />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
