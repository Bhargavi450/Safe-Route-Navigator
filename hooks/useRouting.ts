'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { toast } from 'sonner';

export interface OsrmStep {
  maneuver: { type: string; modifier?: string };
  name: string;
  distance: number;
  duration: number;
}

export interface RouteData {
  coords: [number, number][];
  distance: number;
  duration: number;
  steps: OsrmStep[];
}

async function geocode(
  query: string,
  signal: AbortSignal
): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
      { headers: { 'Accept-Language': 'en' }, signal }
    );
    const data = await res.json();
    if (data?.length > 0) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    return null;
  } catch {
    return null;
  }
}

async function fetchOsrmRoute(
  waypoints: { lat: number; lng: number }[],
  signal: AbortSignal
): Promise<RouteData | null> {
  const coords = waypoints.map((w) => `${w.lng},${w.lat}`).join(';');
  try {
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=true`,
      { signal }
    );
    const data = await res.json();
    if (data.code !== 'Ok' || !data.routes?.length) return null;
    const route = data.routes[0];
    return {
      coords: route.geometry.coordinates.map(([lng, lat]: [number, number]) => [lat, lng] as [number, number]),
      distance: route.distance,
      duration: route.duration,
      steps: route.legs?.[0]?.steps ?? [],
    };
  } catch (err: any) {
    if (err.name === 'AbortError') return null;
    throw err;
  }
}

/** Perpendicular waypoint offset to bias toward populated corridors */
function getSafetyWaypoint(
  src: { lat: number; lng: number },
  dst: { lat: number; lng: number }
): { lat: number; lng: number } {
  const midLat = (src.lat + dst.lat) / 2;
  const midLng = (src.lng + dst.lng) / 2;
  const dLat = dst.lat - src.lat;
  const dLng = dst.lng - src.lng;
  const len = Math.sqrt(dLat * dLat + dLng * dLng) || 0.001;
  const scale = Math.min(len * 0.15, 0.05);
  return { lat: midLat + (-dLng / len) * scale, lng: midLng + (dLat / len) * scale };
}

export function useRouting(source: string, destination: string, enabled: boolean) {
  const [safeRoute, setSafeRoute] = useState<RouteData | null>(null);
  const [shortRoute, setShortRoute] = useState<RouteData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const cacheKeyRef = useRef('');
  const fetchIdRef = useRef(0);

  const doFetch = useCallback(async () => {
    const src = source.trim();
    const dst = destination.trim();
    if (!src || !dst || !enabled) return;

    const key = `${src}|${dst}`;
    if (key === cacheKeyRef.current) return;

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const id = ++fetchIdRef.current;

    setIsLoading(true);
    setError(null);

    try {
      const [srcCoord, dstCoord] = await Promise.all([
        geocode(src, ctrl.signal),
        geocode(dst, ctrl.signal),
      ]);

      if (ctrl.signal.aborted || fetchIdRef.current !== id) return;

      if (!srcCoord || !dstCoord) {
        const msg = !srcCoord ? `Cannot find "${src}"` : `Cannot find "${dst}"`;
        setError(msg);
        toast.error(msg);
        return;
      }

      const safeWp = getSafetyWaypoint(srcCoord, dstCoord);
      const [short, safe] = await Promise.all([
        fetchOsrmRoute([srcCoord, dstCoord], ctrl.signal),
        fetchOsrmRoute([srcCoord, safeWp, dstCoord], ctrl.signal),
      ]);

      if (ctrl.signal.aborted || fetchIdRef.current !== id) return;

      if (!short && !safe) {
        const msg = 'Could not calculate routes. Try again.';
        setError(msg);
        toast.error(msg);
        return;
      }

      cacheKeyRef.current = key;
      setShortRoute(short);
      setSafeRoute(safe ?? short);
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      const msg = 'Routing service unavailable.';
      setError(msg);
      toast.error(msg);
    } finally {
      if (fetchIdRef.current === id) setIsLoading(false);
    }
  }, [source, destination, enabled]);

  // Reset on input change
  useEffect(() => {
    cacheKeyRef.current = '';
    setSafeRoute(null);
    setShortRoute(null);
  }, [source, destination]);

  // Debounced fetch
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(doFetch, 300);
    return () => clearTimeout(t);
  }, [doFetch, enabled]);

  // Cleanup
  useEffect(() => () => { abortRef.current?.abort(); }, []);

  return { safeRoute, shortRoute, isLoading, error, refetch: doFetch };
}
