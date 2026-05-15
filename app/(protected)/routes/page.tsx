'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLocation } from '@/context/LocationContext';
import {
  MapPin,
  ShieldCheck,
  Zap,
  AlertTriangle,
  Clock,
  Search,
  X,
  ArrowRight,
  Navigation,
  Hospital,
  Shield,
} from 'lucide-react';

const QUICK_DESTINATIONS = [
  { label: 'Nearest Police Station', value: 'nearest police station', icon: Shield,    color: 'text-blue-600 dark:text-blue-400',   bg: 'bg-blue-50 dark:bg-blue-900/20'   },
  { label: 'Nearest Hospital',       value: 'nearest hospital',       icon: Hospital,  color: 'text-rose-600 dark:text-rose-400',   bg: 'bg-rose-50 dark:bg-rose-900/20'   },
];

const SEVERITY_CONFIG = {
  high:   { dot: 'bg-red-500',     badge: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',         label: 'High'   },
  medium: { dot: 'bg-amber-500',   badge: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400', label: 'Medium' },
  low:    { dot: 'bg-emerald-500', badge: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400', label: 'Low' },
};

export default function RoutesPage() {
  const router               = useRouter();
  const { dangerZones }      = useLocation();
  const [destination, setDestination] = useState('');
  const [error, setError]    = useState('');
  const inputRef             = useRef<HTMLInputElement>(null);

  const high   = dangerZones.filter((z) => z.severity === 'high').length;
  const medium = dangerZones.filter((z) => z.severity === 'medium').length;
  const low    = dangerZones.filter((z) => z.severity === 'low').length;

  const navigate = (mode: 'safest' | 'shortest', dest?: string) => {
    const d = (dest ?? destination).trim();
    if (!d) {
      setError('Please enter a destination first');
      inputRef.current?.focus();
      return;
    }
    setError('');
    router.push(
      `/dashboard?routePreference=${mode}&destination=${encodeURIComponent(d)}`
    );
  };

  return (
    <div className="bg-background min-h-full">
      <div className="page-container space-y-5">

        {/* ── Header ── */}
        <div className="fade-in-up">
          <div className="flex items-center gap-3 mb-1">
            <div className="bg-accent/10 p-2 rounded-xl">
              <Navigation className="w-5 h-5 text-accent" />
            </div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">Safe Routes</h1>
          </div>
          <p className="text-muted-foreground text-sm ml-12">
            Enter your destination, then choose a navigation mode
          </p>
        </div>

        {/* ── Destination Input ── */}
        <div className="glass-card p-4 fade-in-up delay-75">
          <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
            Where do you want to go?
          </label>

          {/* Search bar */}
          <div className="relative">
            {/* GPS dot */}
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(34,197,94,0.9)] animate-pulse" />
            </div>
            <input
              ref={inputRef}
              type="text"
              value={destination}
              onChange={(e) => { setDestination(e.target.value); setError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && navigate('safest')}
              placeholder="e.g. Indiranagar, MG Road, Koramangala…"
              className="sr-input pl-8 pr-10"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
            />
            {destination && (
              <button
                onClick={() => { setDestination(''); setError(''); inputRef.current?.focus(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                style={{ minHeight: 'unset', minWidth: 'unset' }}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Error */}
          {error && (
            <p className="mt-2 text-xs text-red-500 font-medium flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              {error}
            </p>
          )}

          {/* Quick destinations */}
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_DESTINATIONS.map(({ label, value, icon: Icon, color, bg }) => (
              <button
                key={value}
                onClick={() => setDestination(value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-transparent transition-all active:scale-95 ${
                  destination === value
                    ? `${bg} ${color} border-current`
                    : 'bg-secondary/60 text-muted-foreground hover:text-foreground'
                }`}
                style={{ minHeight: 'unset' }}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Route Mode Cards ── */}
        <div className="space-y-3 fade-in-up delay-150">
          <p className="section-header">Choose Navigation Mode</p>

          {/* Safest Path */}
          <button
            onClick={() => navigate('safest')}
            className="w-full text-left group relative overflow-hidden rounded-2xl border-2 transition-all duration-200 active:scale-[0.98] p-5"
            style={{
              minHeight: 'unset',
              borderColor: destination ? 'rgba(16,185,129,0.5)' : 'rgba(16,185,129,0.25)',
              background: 'rgba(16,185,129,0.05)',
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="rounded-xl p-2.5 flex-shrink-0"
                style={{ background: 'rgba(16,185,129,0.12)' }}
              >
                <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h2 className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                    Safest Path
                  </h2>
                  <span className="text-[10px] bg-emerald-500 text-white font-bold px-2 py-0.5 rounded-full">
                    RECOMMENDED
                  </span>
                </div>
                <p className="text-sm text-emerald-700/75 dark:text-emerald-400/75 leading-relaxed">
                  Avoids danger zones &amp; reported areas — ideal for night travel and solo trips.
                </p>
                <div className="flex items-center gap-1.5 mt-3 text-emerald-600 dark:text-emerald-400 font-semibold text-sm">
                  {destination ? (
                    <>Navigate to &ldquo;<span className="truncate max-w-[160px] inline-block align-bottom">{destination}</span>&rdquo;</>
                  ) : 'Enter a destination above'}
                  <ArrowRight className="w-4 h-4 ml-auto flex-shrink-0 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-400 opacity-50" />
          </button>

          {/* Shortest Path */}
          <button
            onClick={() => navigate('shortest')}
            className="w-full text-left group relative overflow-hidden rounded-2xl border-2 transition-all duration-200 active:scale-[0.98] p-5"
            style={{
              minHeight: 'unset',
              borderColor: destination ? 'rgba(239,68,68,0.5)' : 'rgba(239,68,68,0.25)',
              background: 'rgba(239,68,68,0.05)',
            }}
          >
            <div className="flex items-start gap-3">
              <div
                className="rounded-xl p-2.5 flex-shrink-0"
                style={{ background: 'rgba(239,68,68,0.12)' }}
              >
                <Zap className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h2 className="text-base font-bold text-red-700 dark:text-red-400">
                    Shortest Path
                  </h2>
                  <span className="text-[10px] bg-red-500/20 text-red-700 dark:text-red-400 font-bold px-2 py-0.5 rounded-full border border-red-400/30">
                    FASTEST
                  </span>
                </div>
                <p className="text-sm text-red-700/75 dark:text-red-400/75 leading-relaxed">
                  Quickest route by distance — may pass through reported areas. Use with caution.
                </p>
                <div className="flex items-center gap-1.5 mt-3 text-red-600 dark:text-red-400 font-semibold text-sm">
                  {destination ? (
                    <>Navigate to &ldquo;<span className="truncate max-w-[160px] inline-block align-bottom">{destination}</span>&rdquo;</>
                  ) : 'Enter a destination above'}
                  <ArrowRight className="w-4 h-4 ml-auto flex-shrink-0 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-400 via-red-500 to-red-400 opacity-50" />
          </button>
        </div>

        {/* ── Community Safety Overview ── */}
        <div className="glass-card p-5 fade-in-up delay-225">
          <h2 className="font-bold text-foreground mb-4 flex items-center gap-2 text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Community Safety Overview
          </h2>
          <div className="grid grid-cols-3 gap-3 mb-3">
            {[
              { label: 'High Risk',   count: high,   colorClass: 'text-red-600 dark:text-red-400',         bgClass: 'bg-red-50 dark:bg-red-900/20'         },
              { label: 'Medium Risk', count: medium, colorClass: 'text-amber-600 dark:text-amber-400',     bgClass: 'bg-amber-50 dark:bg-amber-900/20'     },
              { label: 'Low Risk',    count: low,    colorClass: 'text-emerald-600 dark:text-emerald-400', bgClass: 'bg-emerald-50 dark:bg-emerald-900/20' },
            ].map(({ label, count, colorClass, bgClass }) => (
              <div key={label} className={`${bgClass} rounded-xl p-3 text-center`}>
                <p className={`text-2xl font-black tabular-nums ${colorClass}`}>{count}</p>
                <p className="text-[10px] text-muted-foreground font-semibold mt-0.5 uppercase tracking-wide">{label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 flex-shrink-0" />
            Live data — updated instantly when anyone reports an area
          </p>
        </div>

        {/* ── Reported Zones List ── */}
        {dangerZones.length > 0 && (
          <div className="fade-in-up delay-300">
            <p className="section-header">Active Danger Zones ({dangerZones.length})</p>
            <div className="space-y-2">
              {dangerZones.slice(0, 15).map((zone) => {
                const cfg = SEVERITY_CONFIG[zone.severity];
                return (
                  <div
                    key={zone.id}
                    className="glass-card px-4 py-3 flex items-center gap-3"
                  >
                    <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-foreground truncate">{zone.reason}</p>
                      <p className="text-xs text-muted-foreground">
                        {zone.reports} report{zone.reports !== 1 ? 's' : ''}
                        {zone.submittedBy ? ' · Community reported' : ' · Seed zone'}
                      </p>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0 ${cfg.badge}`}>
                      {cfg.label}
                    </span>
                  </div>
                );
              })}
              {dangerZones.length > 15 && (
                <p className="text-xs text-center text-muted-foreground py-2">
                  +{dangerZones.length - 15} more zones visible on the map
                </p>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
