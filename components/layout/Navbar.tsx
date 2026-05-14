'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LogOut, ShieldCheck, Map, FileText, User, Users, Menu } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';

const NAV_LINKS = [
  { label: 'Dashboard', href: '/dashboard', icon: Map },
  { label: 'Reports',   href: '/report',    icon: FileText },
  { label: 'Contacts',  href: '/contacts',  icon: Users },
  { label: 'Profile',   href: '/about',     icon: User },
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
    <nav className="bg-card/80 border-b border-border sticky top-0 z-40 shadow-sm backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14">

          {/* ── Logo ── */}
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-1.5 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-extrabold text-foreground tracking-tight">
              Safe<span className="text-accent">Route</span>
            </span>
          </button>

          {/* ── Desktop Nav Links ── */}
          <div className="hidden sm:flex items-center gap-1">
            {NAV_LINKS.map(({ label, href }) => {
              const active = pathname === href || (href !== '/dashboard' && pathname?.startsWith(href));
              return (
                <button
                  key={href}
                  onClick={() => router.push(href)}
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
          <div className="flex items-center gap-2">
            <ThemeToggle />

            {/* User pill on desktop */}
            {user?.name && (
              <div className="hidden md:flex items-center gap-2 pl-2">
                <div className="w-7 h-7 rounded-full bg-accent/10 flex items-center justify-center">
                  <span className="text-xs font-bold text-accent">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-sm font-medium text-muted-foreground max-w-[120px] truncate">
                  {user.name}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 font-semibold h-8 px-2.5 rounded-lg"
                >
                  <LogOut className="w-3.5 h-3.5 mr-1" />
                  Sign Out
                </Button>
              </div>
            )}

            {/* Hamburger (mobile + desktop overflow) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-lg">
                  <Menu className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-xl">
                {/* Mobile only links */}
                <div className="sm:hidden">
                  {NAV_LINKS.map(({ label, href, icon: Icon }) => (
                    <DropdownMenuItem
                      key={href}
                      onClick={() => router.push(href)}
                      className="cursor-pointer rounded-lg"
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {label}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                </div>
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-red-500 focus:text-red-500 focus:bg-red-50 dark:focus:bg-red-950/30 rounded-lg"
                >
                  <LogOut className="w-4 h-4 mr-2" />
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
