'use client';

import type { RouteData } from '@/hooks/useRouting';

interface RouteComparePanelProps {
  safeRoute: RouteData | null;
  shortRoute: RouteData | null;
  activeRoute: 'safe' | 'short';
  onSelect: (route: 'safe' | 'short') => void;
}

function fmt(seconds: number) {
  const m = Math.round(seconds / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

function fmtDist(m: number) {
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

export default function RouteComparePanel({
  safeRoute,
  shortRoute,
  activeRoute,
  onSelect,
}: RouteComparePanelProps) {
  if (!safeRoute && !shortRoute) return null;

  const timeDiff = safeRoute && shortRoute
    ? Math.round((safeRoute.duration - shortRoute.duration) / 60)
    : 0;

  const glass: React.CSSProperties = {
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    background: 'rgba(10,10,20,0.7)',
    border: '1px solid rgba(255,255,255,0.1)',
  };

  const row = (
    type: 'safe' | 'short',
    route: RouteData,
    icon: string,
    label: string,
    color: string,
    badge: string,
    extra?: string
  ) => {
    const active = activeRoute === type;
    return (
      <button
        key={type}
        onClick={() => onSelect(type)}
        className="w-full flex items-center gap-3 px-4 py-3 transition-all duration-200 hover:bg-white/5 text-left"
        style={{
          borderLeft: active ? `3px solid ${color}` : '3px solid transparent',
          background: active ? `${color}18` : undefined,
        }}
      >
        <span className="text-xl shrink-0">{icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-semibold" style={{ color }}>
              {label}
            </span>
            {extra && <span className="text-[11px]" style={{ color: `${color}99` }}>{extra}</span>}
          </div>
          <p className="text-[11px] text-white/50 mt-0.5">
            {fmt(route.duration)} · {fmtDist(route.distance)}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span
            className="text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ background: `${color}25`, color }}
          >
            {badge}
          </span>
          {active && (
            <span className="text-[10px] font-medium" style={{ color }}>● Active</span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="rounded-2xl overflow-hidden shadow-2xl w-72 text-white" style={glass}>
      {safeRoute &&
        row('safe', safeRoute, '🛡️', 'Safe Route', '#22C55E', 'RECOMMENDED',
          timeDiff > 0 ? `+${timeDiff} min` : undefined)}
      <div className="h-px bg-white/10 mx-4" />
      {shortRoute &&
        row('short', shortRoute, '⚡', 'Short Route', '#F59E0B', 'HIGHER RISK', 'Faster')}
    </div>
  );
}
