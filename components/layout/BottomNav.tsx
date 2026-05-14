'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MapPin, AlertCircle, Users, Info, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

const routes = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: MapPin,
  },
  {
    href: '/routes',
    label: 'Routes',
    icon: BarChart3,
  },
  {
    href: '/report',
    label: 'Report',
    icon: AlertCircle,
  },
  {
    href: '/contacts',
    label: 'Contacts',
    icon: Users,
  },
  {
    href: '/about',
    label: 'More',
    icon: Info,
  },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 md:hidden bg-card border-t border-border">
      <div className="flex justify-around items-center h-16">
        {routes.map((route) => {
          const Icon = route.icon;
          const isActive = pathname === route.href;

          return (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors',
                isActive
                  ? 'bg-accent/10 text-accent border-t-2 border-accent'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{route.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
