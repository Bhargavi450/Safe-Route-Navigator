'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MapPin, AlertCircle, Users, Info, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

const routes = [
  { href: '/dashboard', label: 'Map',      icon: MapPin      },
  { href: '/routes',    label: 'Routes',   icon: BarChart3   },
  { href: '/report',    label: 'Report',   icon: AlertCircle },
  { href: '/contacts',  label: 'Contacts', icon: Users       },
  { href: '/about',     label: 'More',     icon: Info        },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      {/* ── Mobile bottom nav (fixed full-width bar) ── */}
      <nav
        className="fixed bottom-0 left-0 right-0 md:hidden"
        style={{
          zIndex: 1100,
          background: 'var(--card)',
          borderTop: '1px solid var(--border)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          boxShadow: '0 -2px 20px rgba(0,0,0,0.08)',
        }}
      >
        <div className="flex justify-around items-center h-16">
          {routes.map((route) => {
            const Icon     = route.icon;
            const isActive = pathname === route.href ||
              (route.href !== '/dashboard' && pathname?.startsWith(route.href));
            return (
              <Link
                key={route.href}
                href={route.href}
                className={cn(
                  'relative flex flex-col items-center justify-center gap-0.5 flex-1 h-full',
                  'transition-all duration-200 active:scale-90',
                  isActive ? 'text-accent' : 'text-muted-foreground'
                )}
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                {isActive && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-b-full bg-accent"
                    aria-hidden="true"
                  />
                )}
                <Icon className={cn('transition-transform duration-200', isActive ? 'w-5 h-5 scale-110' : 'w-5 h-5')} />
                <span className={cn('text-[10px] font-semibold tracking-wide', isActive ? 'text-accent' : 'text-muted-foreground')}>
                  {route.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ── Desktop floating dock (centered pill at bottom) ── */}
      <div
        className="hidden md:flex fixed bottom-5 left-1/2 -translate-x-1/2 items-center gap-1 px-3 py-2 rounded-2xl"
        style={{
          zIndex: 1100,
          background: 'var(--card)',
          border: '1px solid var(--border)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
        }}
      >
        {routes.map((route) => {
          const Icon     = route.icon;
          const isActive = pathname === route.href ||
            (route.href !== '/dashboard' && pathname?.startsWith(route.href));
          return (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200',
                'hover:scale-105 active:scale-95',
                isActive
                  ? 'bg-accent text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
              )}
              style={{ minHeight: 'unset', minWidth: 'unset' }}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{route.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Desktop dock spacer so content doesn't hide behind the dock */}
      <div className="hidden md:block h-20" aria-hidden="true" />
    </>
  );
}
