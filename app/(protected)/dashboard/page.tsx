'use client';

import { useRef, useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import MapView from '@/components/features/MapView';
import SOSButton from '@/components/features/SosButton';
import {
  Shield,
  PlusSquare,
  Navigation,
  ArrowUpRight,
  ArrowUpLeft,
  ArrowUp,
  AlertTriangle,
  Crosshair,
  MapPin,
  X,
  RotateCcw,
} from 'lucide-react';

/* ── tiny helper ── */
const scoreColor = (s: number) =>
  s > 70 ? '#22c55e' : s > 40 ? '#f59e0b' : '#ef4444';
const scoreLabel = (s: number) =>
  s > 70 ? 'Safe' : s > 40 ? 'Caution' : 'Danger';

export default function DashboardPage() {
  const router        = useRouter();
  const searchParams   = useSearchParams();
  const [destination, setDestination]           = useState('');
  const [routePreference, setRoutePreference]   = useState<'safest' | 'shortest'>('safest');
  const [isNavigating, setIsNavigating]         = useState(false);
  const [safetyScore, setSafetyScore]           = useState<number | null>(null);
  const [actualDestinationName, setActualDestinationName] = useState('');
  const [routeInfo, setRouteInfo]               = useState('');
  const [turnInstruction, setTurnInstruction]   = useState('');
  const [distanceToTurn, setDistanceToTurn]     = useState('');
  const [followUser, setFollowUser]             = useState(true);
  const locateMeHandlerRef = useRef<(() => void) | null>(null);

  // Auto-start navigation if coming from Routes page with query params
  useEffect(() => {
    const dest = searchParams.get('destination');
    const pref = searchParams.get('routePreference') as 'safest' | 'shortest' | null;
    if (dest) {
      setDestination(dest);
      if (pref === 'shortest' || pref === 'safest') setRoutePreference(pref);
      // Small delay so MapView mounts before navigation starts
      const t = setTimeout(() => startNav(dest), 600);
      return () => clearTimeout(t);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRouteCalculated = (route: any) => {
    if (typeof route.safetyScore === 'number') setSafetyScore(route.safetyScore);
    if (route.destinationName) setActualDestinationName(route.destinationName);
    else setActualDestinationName('');
    if (route.distance) {
      const km   = (route.distance / 1000).toFixed(1);
      const mins = Math.round(route.duration / 60);
      setRouteInfo(`${km} km · ~${mins} min`);
    }
  };

  const startNav = (dest: string) => {
    setDestination(dest);
    setIsNavigating(true);
    setSafetyScore(null);
    setRouteInfo('');
    setTurnInstruction('');
    setDistanceToTurn('');
  };

  const exitNav = () => {
    setIsNavigating(false);
    setSafetyScore(null);
    setRouteInfo('');
    setTurnInstruction('');
    setDistanceToTurn('');
    setActualDestinationName('');
  };

  /* arrow icon for turn instruction */
  const TurnIcon = turnInstruction.toLowerCase().includes('left')
    ? ArrowUpLeft
    : turnInstruction.toLowerCase().includes('right')
      ? ArrowUpRight
      : ArrowUp;

  const isEmergencyDest =
    destination === 'nearest police station' || destination === 'nearest hospital';

  return (
    <div className="relative w-full bg-zinc-900 overflow-hidden" style={{ height: '100%' }}>

      {/* ── Full-screen map ── */}
      <MapView
        height="h-full"
        showDangerZones={true}
        source="My Location"
        destination={destination}
        routePreference={routePreference}
        isNavigating={isNavigating}
        onRouteCalculated={handleRouteCalculated}
        followUser={followUser}
        onProgressUpdate={(d) => {
          setTurnInstruction(d.turnInstruction);
          setDistanceToTurn(d.distanceToTurn);
        }}
        onLocateMe={(h) => { locateMeHandlerRef.current = h; }}
      />

      {/* ══════════════════════════════════════════════════════════════
          SEARCH / START PANEL  (hidden during navigation)
      ══════════════════════════════════════════════════════════════ */}
      {!isNavigating && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-[800] w-[92%] max-w-xl"
          style={{ filter: 'drop-shadow(0 4px 24px rgba(0,0,0,0.25))' }}
        >
          {/* Glass card */}
          <div
            className="rounded-2xl border border-white/20 overflow-hidden"
            style={{
              background: 'rgba(255,255,255,0.88)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* Route preference toggle */}
            <div className="flex border-b border-black/8">
              {(['safest', 'shortest'] as const).map((pref) => (
                <button
                  key={pref}
                  onClick={() => setRoutePreference(pref)}
                  className={`flex-1 py-2 text-xs font-semibold tracking-wide transition-colors ${
                    routePreference === pref
                      ? pref === 'safest'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-red-500 text-white'
                      : 'text-gray-500 hover:bg-black/5'
                  }`}
                >
                  {pref === 'safest' ? '🟢 Safest Route' : '🔴 Shortest Route'}
                </button>
              ))}
            </div>

            {/* Input row */}
            <div className="flex items-center gap-2 px-3 py-2.5">
              {/* GPS indicator */}
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(34,197,94,0.9)] animate-pulse" />
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              </div>

              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Where to?"
                className="flex-1 bg-transparent text-sm text-gray-800 font-medium placeholder:text-gray-400 focus:outline-none"
                onKeyDown={(e) => e.key === 'Enter' && destination.trim() && startNav(destination)}
              />

              {destination && (
                <button
                  onClick={() => setDestination('')}
                  className="p-1 rounded-full hover:bg-black/10 text-gray-400 transition-colors flex-shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                onClick={() => destination.trim() && startNav(destination)}
                disabled={!destination.trim()}
                className="ml-1 bg-accent text-white text-xs font-bold px-3 py-1.5 rounded-lg
                           disabled:opacity-40 hover:bg-accent/90 transition-colors flex-shrink-0"
              >
                Go
              </button>
            </div>

            {/* Emergency shortcut buttons */}
            <div className="flex border-t border-black/8">
              <button
                onClick={() => startNav('nearest police station')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold
                           text-blue-700 hover:bg-blue-50 transition-colors border-r border-black/8"
              >
                <Shield className="w-3.5 h-3.5" /> Nearest Police
              </button>
              <button
                onClick={() => startNav('nearest hospital')}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold
                           text-rose-600 hover:bg-rose-50 transition-colors"
              >
                <PlusSquare className="w-3.5 h-3.5" /> Nearest Hospital
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          NAVIGATION BANNER  (compact pill at top)
      ══════════════════════════════════════════════════════════════ */}
      {isNavigating && (
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-[900] w-[94%] max-w-md"
          style={{ filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.3))' }}
        >
          {turnInstruction ? (
            <div
              className="flex items-center gap-3 px-4 py-3 rounded-2xl"
              style={{
                background: routePreference === 'safest'
                  ? 'linear-gradient(135deg, #059669, #10b981)'
                  : 'linear-gradient(135deg, #dc2626, #ef4444)',
                backdropFilter: 'blur(12px)',
              }}
            >
              {/* Turn icon in frosted pill */}
              <div className="bg-white/20 rounded-xl p-2 flex-shrink-0">
                <TurnIcon className="w-5 h-5 text-white" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-white font-extrabold text-base leading-tight tabular-nums">
                  {distanceToTurn}
                </p>
                <p className="text-white/80 text-xs font-medium truncate mt-0.5">
                  {turnInstruction}
                </p>
              </div>

              {/* Route info */}
              {routeInfo && (
                <span className="text-white/70 text-xs font-medium flex-shrink-0 hidden sm:block">
                  {routeInfo}
                </span>
              )}
            </div>
          ) : (
            // Loading state while route is being calculated
            <div
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-2xl"
              style={{ background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(12px)' }}
            >
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              <span className="text-white text-sm font-medium">Calculating route…</span>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          BOTTOM-LEFT INFO CARD  (safety score + controls)
      ══════════════════════════════════════════════════════════════ */}
      {isNavigating && (
        <div
          className="absolute z-[800] left-3"
          style={{
            bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
            width: 'min(12rem, 42vw)',
            filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.3))',
          }}
        >
          <div
            className="rounded-2xl border border-white/15 p-3 flex flex-col gap-2"
            style={{
              background: 'rgba(15,15,20,0.75)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
            }}
          >
            {/* Safety score */}
            {safetyScore !== null && (
              <div className="flex items-center justify-between">
                <span className="text-white/60 text-xs font-medium">Safety</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className="text-sm font-black tabular-nums"
                    style={{ color: scoreColor(safetyScore) }}
                  >
                    {safetyScore}
                  </span>
                  <span className="text-white/40 text-xs">/100</span>
                  <span
                    className="text-xs font-semibold px-1.5 py-0.5 rounded-full"
                    style={{
                      background: scoreColor(safetyScore) + '25',
                      color: scoreColor(safetyScore),
                    }}
                  >
                    {scoreLabel(safetyScore)}
                  </span>
                </div>
              </div>
            )}

            {/* Route info */}
            {routeInfo && (
              <p className="text-white/50 text-xs font-medium">{routeInfo}</p>
            )}

            {/* Exit button */}
            <button
              onClick={exitNav}
              className="flex items-center justify-center gap-1.5 w-full py-2 rounded-xl
                         bg-red-500 hover:bg-red-400 active:bg-red-600
                         text-white text-xs font-bold transition-colors mt-1"
            >
              <X className="w-3.5 h-3.5" /> Exit Navigation
            </button>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          EMERGENCY DESTINATION CARD  (slide in from left)
      ══════════════════════════════════════════════════════════════ */}
      {isEmergencyDest && isNavigating && actualDestinationName && (
        <div
          className="absolute z-[850]"
          style={{
            top: turnInstruction ? '90px' : '72px',
            left: '12px',
            width: 'min(15rem, 55vw)',
            filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.3))',
          }}
        >
          <div className="rounded-2xl overflow-hidden border border-white/15">
            <div className="relative h-32 w-full">
              <img
                src={
                  destination === 'nearest police station'
                    ? 'https://images.unsplash.com/photo-1587574293340-e0011c4e8ecf?auto=format&fit=crop&w=600&q=80'
                    : 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80'
                }
                alt={actualDestinationName}
                className="object-cover w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <p className="absolute bottom-2 left-3 right-3 text-white text-xs font-bold leading-tight">
                {actualDestinationName}
              </p>
            </div>
            <div
              className="px-3 py-2 flex items-center gap-2"
              style={{ background: 'rgba(15,15,20,0.8)', backdropFilter: 'blur(12px)' }}
            >
              <div
                className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0"
              />
              <span className="text-emerald-400 text-xs font-semibold">
                {destination.includes('police') ? 'Police Station' : 'Hospital'} · 24/7
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          FLOATING ACTION BUTTONS  (right side)
      ══════════════════════════════════════════════════════════════ */}
      <div
        className="absolute right-3 z-[900] flex flex-col gap-2.5"
        style={{ bottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
      >

        {/* Locate me */}
        <button
          onClick={() => locateMeHandlerRef.current?.()}
          title="My Location"
          className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg
                     border border-white/20 text-white transition-all active:scale-90"
          style={{
            background: followUser && isNavigating
              ? 'linear-gradient(135deg,#2563eb,#3b82f6)'
              : 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <Crosshair className="w-5 h-5" />
        </button>

        {/* Follow toggle (navigation only) */}
        {isNavigating && (
          <button
            onClick={() => setFollowUser(!followUser)}
            title={followUser ? 'Following' : 'Follow me'}
            className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg
                       border border-white/20 text-white transition-all active:scale-90"
            style={{
              background: followUser
                ? 'linear-gradient(135deg,#059669,#10b981)'
                : 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <Navigation className="w-5 h-5" />
          </button>
        )}

        {/* Reset / back to search (navigation only) */}
        {isNavigating && (
          <button
            onClick={exitNav}
            title="Back to search"
            className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg
                       border border-white/20 text-white transition-all active:scale-90"
            style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)' }}
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        )}

        {/* Report hazard */}
        <button
          onClick={() => router.push('/report')}
          title="Report Hazard"
          className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg
                     text-white transition-all active:scale-90 border border-amber-400/30"
          style={{ background: 'linear-gradient(135deg,#d97706,#f59e0b)' }}
        >
          <AlertTriangle className="w-5 h-5" />
        </button>

        {/* SOS */}
        <SOSButton position="inline" size="lg" />
      </div>
    </div>
  );
}
