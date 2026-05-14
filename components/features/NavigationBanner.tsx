'use client';

import type { OsrmStep } from '@/hooks/useRouting';

interface NavigationBannerProps {
  isNavigating: boolean;
  steps: OsrmStep[];
  currentStepIndex: number;
  distanceToTurn: string;
}

function getIcon(step?: OsrmStep): string {
  if (!step) return '↑';
  const { type, modifier: mod = '' } = step.maneuver;
  if (type === 'arrive') return '🏁';
  if (type === 'depart') return '↑';
  if (type === 'roundabout' || type === 'rotary') return '🔄';
  if (type === 'merge') return '⤵';
  if (type === 'fork') return mod.includes('left') ? '↖' : '↗';
  if (mod === 'uturn') return '↩';
  if (mod === 'sharp left') return '⬅';
  if (mod === 'sharp right') return '➡';
  if (mod === 'left') return '↰';
  if (mod === 'right') return '↱';
  if (mod === 'slight left') return '↖';
  if (mod === 'slight right') return '↗';
  return '↑';
}

function getText(step?: OsrmStep): string {
  if (!step) return 'Follow the route';
  const { type, modifier: mod = '' } = step.maneuver;
  const on = step.name ? ` onto ${step.name}` : '';
  if (type === 'depart') return `Start${on}`;
  if (type === 'arrive') return 'You have arrived';
  if (type === 'turn' || type === 'new name') {
    if (mod === 'left') return `Turn left${on}`;
    if (mod === 'right') return `Turn right${on}`;
    if (mod === 'slight left') return `Bear left${on}`;
    if (mod === 'slight right') return `Bear right${on}`;
    if (mod === 'sharp left') return `Sharp left${on}`;
    if (mod === 'sharp right') return `Sharp right${on}`;
    if (mod === 'uturn') return 'Make a U-turn';
  }
  if (type === 'roundabout') return `Enter roundabout${on}`;
  if (type === 'merge') return `Merge${on}`;
  if (type === 'fork') return mod.includes('left') ? `Keep left${on}` : `Keep right${on}`;
  return `Continue${on}`;
}

export default function NavigationBanner({
  isNavigating,
  steps,
  currentStepIndex,
  distanceToTurn,
}: NavigationBannerProps) {
  const cur = steps[currentStepIndex];
  const next = steps[currentStepIndex + 1];

  return (
    <div
      className={`absolute top-4 left-1/2 -translate-x-1/2 z-[900] w-[90%] max-w-md rounded-2xl shadow-2xl text-white overflow-hidden transition-all duration-500 ease-in-out ${
        isNavigating ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
      }`}
      style={{ background: 'linear-gradient(135deg,#00c853 0%,#00a846 100%)' }}
    >
      <div className="flex items-center gap-4 p-4">
        <div className="bg-white/20 w-16 h-16 rounded-xl flex items-center justify-center shrink-0 backdrop-blur-sm">
          <span className="text-3xl leading-none">{getIcon(cur)}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-3xl font-bold leading-none tracking-tight">{distanceToTurn || '–'}</p>
          <p className="text-sm font-medium text-white/90 mt-0.5 truncate">{getText(cur)}</p>
          {next && (
            <p className="text-xs text-white/60 mt-1 truncate">Then: {getText(next)}</p>
          )}
        </div>
      </div>

      {steps.length > 0 && (
        <div className="h-1 bg-white/20 mx-4 mb-3 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all duration-700"
            style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
