'use client';

import { cn } from '@/lib/utils';

import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LogOut, ShieldCheck, Map, FileText, User, Users } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ThemeToggle } from '@/components/theme-toggle';

const NAV_LINKS = [
  { label: 'Dashboard', href: '/dashboard', icon: Map      },
  { label: 'Reports',   href: '/report',    icon: FileText },
  { label: 'Contacts',  href: '/contacts',  icon: Users    },
  { label: 'Profile',   href: '/about',     icon: User     },
];

export default function Navbar() {
  const router   = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur-xl shadow-sm">
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="flex justify-between items-center h-14">

          {/* ── Logo ── */}
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            style={{ minHeight: 'unset', minWidth: 'unset' }}
          >
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-1.5 shadow-sm flex-shrink-0">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="text-base font-extrabold text-foreground tracking-tight">
              Safe<span className="text-accent">Route</span>
            </span>
          </button>

          {/* ── Desktop Nav Links ── */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ label, href }) => {
              const active =
                pathname === href ||
                (href !== '/dashboard' && pathname?.startsWith(href));
              return (
                <button
                  key={href}
                  onClick={() => router.push(href)}
                  style={{ minHeight: 'unset' }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    active
                      ? 'bg-accent/10 text-accent font-semibold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* ── Right side ── */}
          <div className="flex items-center gap-1.5">
            <ThemeToggle />

            {/* User avatar pill — desktop: shows name */}
            {user && (
              <div className="hidden md:flex items-center gap-2 pl-1 border-l border-border ml-1">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent to-blue-700 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-xs font-bold text-white">
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-sm font-medium text-foreground/80 max-w-[120px] truncate hidden lg:block">
                  {user.displayName || user.email?.split('@')[0]}
                </span>
              </div>
            )}

            {/* Unified menu — mobile hamburger + desktop user dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                className="p-2 rounded-xl hover:bg-secondary text-muted-foreground focus:outline-none focus:bg-secondary transition-colors flex items-center justify-center"
                style={{ minHeight: '40px', minWidth: '40px' }}
                aria-label="Menu"
              >
                {/* 3-line hamburger */}
                <span className="flex flex-col gap-[5px] w-5">
                  <span className="block h-[2px] w-full bg-current rounded-full transition-all" />
                  <span className="block h-[2px] w-3.5 bg-current rounded-full transition-all" />
                  <span className="block h-[2px] w-full bg-current rounded-full transition-all" />
                </span>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-60 rounded-2xl p-1.5 shadow-2xl border border-border bg-popover text-popover-foreground"
              >
                {/* User info header */}
                {user && (
                  <>
                    <div className="px-3 py-3 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent to-blue-700 flex items-center justify-center flex-shrink-0 shadow-md">
                        <span className="text-base font-bold text-white">
                          {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">
                          {user.displayName || 'User'}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <DropdownMenuSeparator />
                  </>
                )}

                {/* Nav links */}
                {NAV_LINKS.map(({ label, href, icon: Icon }) => {
                  const active =
                    pathname === href ||
                    (href !== '/dashboard' && pathname?.startsWith(href));
                  return (
                  <DropdownMenuItem
                      key={href}
                      onSelect={() => router.push(href)}
                      className={cn(
                        'cursor-pointer rounded-xl mb-0.5 font-medium py-2.5 text-foreground',
                        active && 'bg-accent/10 !text-accent'
                      )}
                    >
                      <Icon className="w-4 h-4 mr-3 flex-shrink-0" />
                      {label}
                    </DropdownMenuItem>
                  );
                })}

                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    handleLogout();
                  }}
                  className="cursor-pointer text-red-500 focus:text-red-500 focus:bg-red-50 dark:focus:bg-red-950/30 rounded-xl font-medium py-2.5"
                >
                  <LogOut className="w-4 h-4 mr-3" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}
