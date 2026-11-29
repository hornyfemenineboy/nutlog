'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LEXICON } from '@/lib/lexicon';

const NAV_ITEMS = [
  { href: '/', label: LEXICON.nav.today },
  { href: '/log', label: LEXICON.nav.history },
  { href: '/heatmap', label: LEXICON.nav.heatmap },
  { href: '/edging', label: LEXICON.nav.edging },
  { href: '/streaks', label: LEXICON.nav.streaks },
  { href: '/diet', label: LEXICON.nav.diet },
  { href: '/journal', label: LEXICON.nav.journal },
  { href: '/tags', label: LEXICON.nav.tags },
  { href: '/mood', label: LEXICON.nav.mood },
  { href: '/gallery', label: LEXICON.nav.gallery },
  { href: '/links', label: LEXICON.nav.links },
  { href: '/wrapped', label: LEXICON.nav.wrapped },
  { href: '/stats', label: LEXICON.nav.stats },
  { href: '/dashboard', label: LEXICON.nav.dashboard },
  { href: '/settings', label: LEXICON.nav.settings },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="nav no-print" aria-label="Main navigation">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`${
              isActive ? 'active' : ''
            }`}
            aria-current={isActive ? 'page' : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}