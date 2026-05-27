'use client';

import { useEffect, useRef, useState } from 'react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useLocation } from '@/context/LocationContext';

interface MapViewProps {
  showDangerZones?: boolean;
  height?: string;
  source?: string;
  destination?: string;
  routePreference?: 'safest' | 'shortest';
  onRouteCalculated?: (route: any) => void;
  isNavigating?: boolean;
  onProgressUpdate?: (data: { turnInstruction: string; distanceToTurn: string }) => void;
  followUser?: boolean;
  onLocateMe?: (handler: () => void) => void;
}

// Parsed OSRM step with real geographic maneuver location
interface NavStep {
  location: [number, number]; // [lat, lng]
  instruction: string;
  distance: number; // meters to next step
}

// ── Geocoder via Nominatim (no API key) ─────────────────────────────────────
async function geocode(query: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    if (data?.length > 0) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    return null;
  } catch {
    return null;
  }
}

// ── Overpass API for nearest amenity ─────────────────────────────────────────
async function fetchOverpassData(overpassQuery: string) {
  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      },
      body: `data=${encodeURIComponent(overpassQuery)}`,
    });
    
    if (!res.ok) {
      console.error(`Overpass API error: ${res.status} ${res.statusText}`);
      return null;
    }
    return await res.json();
  } catch (e) {
    console.error("Overpass API exception:", e);
    return null;
  }
}

async function fetchNearest(query: string, srcCoord: { lat: number; lng: number } | null): Promise<{ lat: number; lng: number } | null> {
  if (!srcCoord) return null;
  const isPolice = query.includes('police');
  
  const overpassQuery = isPolice
    ? `[out:json][timeout:10];
(
  node["amenity"="police"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
  way["amenity"="police"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
  relation["amenity"="police"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
);
out center;`
    : `[out:json][timeout:10];
(
  node["amenity"="hospital"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
  way["amenity"="hospital"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
  relation["amenity"="hospital"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
  node["amenity"="clinic"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
  way["amenity"="clinic"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
  relation["amenity"="clinic"](around:15000, ${srcCoord.lat}, ${srcCoord.lng});
);
out center;`;

  try {
    const data = await fetchOverpassData(overpassQuery);
    if (!data) return null;
    if (data?.elements?.length > 0) {
      let closest: { lat: number; lng: number; name?: string } | null = null;
      let minDst = Infinity;
      for (const el of data.elements) {
        const lat = el.lat || el.center?.lat;
        const lon = el.lon || el.center?.lon;
        if (lat && lon) {
          const d = distanceBetween([srcCoord.lat, srcCoord.lng], [lat, lon]);
          if (d < minDst) {
            minDst = d;
            closest = { lat, lng: lon, name: el.tags?.name || (isPolice ? 'Police Station' : 'Hospital') };
          }
        }
      }
      return closest;
    }
    return null;
  } catch (e) {
    console.error("Overpass API error:", e);
    return null;
  }
}

// ── Haversine distance in metres ─────────────────────────────────────────────
function distanceBetween(a: [number, number], b: [number, number]): number {
  const R = 6_371_000;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLon = ((b[1] - a[1]) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a[0] * Math.PI) / 180) *
      Math.cos((b[0] * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

// ── Compass bearing from A→B (degrees, 0=N) ──────────────────────────────────
function bearing(a: [number, number], b: [number, number]): number {
  const dLon = ((b[1] - a[1]) * Math.PI) / 180;
  const lat1 = (a[0] * Math.PI) / 180;
  const lat2 = (b[0] * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

// ── Human-readable text from an OSRM step ────────────────────────────────────
function formatOsrmStep(step: any): string {
  const maneuver = step?.maneuver;
  if (!maneuver) return 'Continue';
  const type: string = maneuver.type ?? '';
  const modifier: string = maneuver.modifier ?? '';
  const road = step.name ? ` onto ${step.name}` : '';

  if (type === 'depart') return `Head${road}`;
  if (type === 'arrive') return 'Arrive at destination';
  if (type === 'turn') {
    if (modifier === 'left') return `Turn left${road}`;
    if (modifier === 'right') return `Turn right${road}`;
    if (modifier === 'slight left') return `Bear left${road}`;
    if (modifier === 'slight right') return `Bear right${road}`;
    if (modifier === 'sharp left') return `Sharp left${road}`;
    if (modifier === 'sharp right') return `Sharp right${road}`;
    if (modifier === 'uturn') return 'Make a U-turn';
  }
  if (type === 'roundabout' || type === 'rotary') return `Enter roundabout${road}`;
  if (type === 'merge') return `Merge${road}`;
  if (type === 'fork') return modifier.includes('left') ? `Keep left${road}` : `Keep right${road}`;
  if (type === 'on ramp') return 'Take the on-ramp';
  if (type === 'off ramp') return 'Take the exit';
  if (type === 'end of road') return modifier.includes('left') ? `Turn left${road}` : `Turn right${road}`;
  return `Continue${road}`;
}

// ── Closest index on a polyline to a given point ─────────────────────────────
function closestIndexOnPath(pos: [number, number], path: [number, number][]): number {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < path.length; i++) {
    const d = distanceBetween(pos, path[i]);
    if (d < bestDist) { bestDist = d; best = i; }
  }
  return best;
}

// ── Geometry-only turn instruction (fallback when OSRM steps unavailable) ────
function geometryInstruction(
  userPos: [number, number],
  path: [number, number][]
): { turnInstruction: string; distanceToTurn: string } {
  const startIdx = closestIndexOnPath(userPos, path);
  let distToTurn = 0;
  let turnInstruction = 'Continue straight';

  for (let i = startIdx; i < path.length - 2; i++) {
    distToTurn += distanceBetween(path[i], path[i + 1]);
    const b1 = bearing(path[i], path[i + 1]);
    const b2 = bearing(path[i + 1], path[i + 2]);
    let diff = b2 - b1;
    if (diff < -180) diff += 360;
    if (diff > 180) diff -= 360;
    if (Math.abs(diff) > 30) {
      turnInstruction = diff > 0 ? 'Turn right' : 'Turn left';
      break;
    }
  }

  const distLabel =
    distToTurn < 1000 ? `${Math.round(distToTurn)}m` : `${(distToTurn / 1_000).toFixed(1)}km`;
  return { turnInstruction, distanceToTurn: distLabel };
}

// ─────────────────────────────────────────────────────────────────────────────
export default function MapView({
  showDangerZones = true,
  height = 'h-screen',
  source,
  destination,
  routePreference = 'safest',
  onRouteCalculated,
  isNavigating = false,
  onProgressUpdate,
  followUser = true,
  onLocateMe,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);

  // Map layers / markers
  const routeLayerRef = useRef<any>(null);
  const navMarkerRef = useRef<any>(null);      // Blue GPS dot (real position, shown during nav)
  const locationMarkerRef = useRef<any>(null); // Green dot (always visible)
  const dangerCirclesRef = useRef<any[]>([]);

  // Route data
  const routePathRef = useRef<[number, number][]>([]);
  const navStepsRef = useRef<NavStep[]>([]);       // OSRM steps with real maneuver locations
  const passedStepIdxRef = useRef<number>(0);      // index of next upcoming step

  // Stable ref for current GPS position (avoids stale closures)
  const latRef = useRef<number | null>(null);
  const lngRef = useRef<number | null>(null);

  const [loading, setLoading] = useState(true);

  const { latitude, longitude } = useGeolocation();
  const { dangerZones } = useLocation();

  // Keep latRef/lngRef in sync
  useEffect(() => { latRef.current = latitude; }, [latitude]);
  useEffect(() => { lngRef.current = longitude; }, [longitude]);

  // ── 1. Initialize Leaflet map once ──────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      if (!mapRef.current) return;

      const L = (await import('leaflet')).default;
      if (cancelled) return;

      leafletRef.current = L;

      // Inject Leaflet CSS
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // Fix default icon paths broken by webpack
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      // Guard against StrictMode double-mount
      if ((mapRef.current as any)._leaflet_id) {
        (mapRef.current as any)._leaflet_id = undefined;
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      if (cancelled || !mapRef.current) return;

      const center: [number, number] = [
        latRef.current ?? 16.8524,
        lngRef.current ?? 74.5815,
      ];

      const map = L.map(mapRef.current, {
        center,
        zoom: 15,
        zoomControl: false,
        attributionControl: true,
      });

      if (cancelled) { map.remove(); return; }

      // OpenStreetMap tiles (free, no API key)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      L.control.zoom({ position: 'topright' }).addTo(map);

      mapInstanceRef.current = map;
      setLoading(false);

      // Expose locate-me via a ref so the callback is never stale
      if (onLocateMe) {
        onLocateMe(() => {
          const lat = latRef.current;
          const lng = lngRef.current;
          if (mapInstanceRef.current && lat && lng) {
            mapInstanceRef.current.setView([lat, lng], 17, { animate: true });
          }
        });
      }
    };

    init();

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      if (mapRef.current) delete (mapRef.current as any)._leaflet_id;
      leafletRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── 2. Real GPS location marker (green dot — always visible) ────────────────
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapInstanceRef.current;
    if (!L || !map || !latitude || !longitude) return;

    const pos: [number, number] = [latitude, longitude];

    if (!locationMarkerRef.current) {
      const icon = L.divIcon({
        className: '',
        html: `<div style="
          width:14px;height:14px;
          background:#2DC653;
          border:2px solid #fff;
          border-radius:50%;
          box-shadow:0 0 8px rgba(45,198,83,0.9);
        "></div>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      });
      locationMarkerRef.current = L.marker(pos, { icon, zIndex: 900 }).addTo(map);
    } else {
      locationMarkerRef.current.setLatLng(pos);
    }

    // Pan to user only when NOT navigating (navigation effect handles panning)
    if (!isNavigating) {
      map.setView(pos, map.getZoom(), { animate: true });
    }
  }, [latitude, longitude, isNavigating]);

  // ── 3. Danger zone circles ───────────────────────────────────────────────────
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapInstanceRef.current;
    if (!L || !map || !showDangerZones) return;

    dangerCirclesRef.current.forEach((c) => c.remove());
    dangerCirclesRef.current = [];

    dangerZones.forEach((zone) => {
      const color =
        zone.severity === 'high' ? '#E63946' :
        zone.severity === 'medium' ? '#ffd700' : '#2DC653';

      const circle = L.circle([zone.latitude, zone.longitude], {
        radius: zone.radius,
        color,
        fillColor: color,
        fillOpacity: 0.18,
        weight: 2,
      }).addTo(map);

      circle.bindPopup(`<b>${zone.reason}</b><br><small>${zone.reports} reports</small>`);
      dangerCirclesRef.current.push(circle);
    });
  }, [dangerZones, showDangerZones]);

  // ── 4. Route calculation (OSRM — free, real roads) ──────────────────────────
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapInstanceRef.current;

    // Clear previous route
    if (routeLayerRef.current) { routeLayerRef.current.remove(); routeLayerRef.current = null; }
    routePathRef.current = [];
    navStepsRef.current = [];
    passedStepIdxRef.current = 0;

    if (!L || !map || !source || !destination || !isNavigating) return;

    const drawRoute = async () => {
      // ── Use REAL GPS as source if available ────────────────────────────────
      const gpsSrc =
        latRef.current != null && lngRef.current != null
          ? { lat: latRef.current, lng: lngRef.current }
          : null;

      const srcCoord = gpsSrc || await geocode(source);
      const dstCoord = destination === 'nearest police station' || destination === 'nearest hospital'
        ? await fetchNearest(destination, srcCoord)
        : await geocode(destination);

      if (!srcCoord || !dstCoord) {
        console.warn('[MapView] Could not geocode one or both locations');
        if (onProgressUpdate) onProgressUpdate({ turnInstruction: '⚠️ Location not found', distanceToTurn: '' });
        return;
      }

      // ── Request up to 3 alternative routes from OSRM ──────────────────────
      const osrmUrl =
        `https://router.project-osrm.org/route/v1/driving/` +
        `${srcCoord.lng},${srcCoord.lat};${dstCoord.lng},${dstCoord.lat}` +
        `?overview=full&geometries=geojson&steps=true&alternatives=3`;

      try {
        const res = await fetch(osrmUrl);
        const data = await res.json();

        if (data.code !== 'Ok' || !data.routes?.length) {
          console.warn('[MapView] OSRM returned no routes');
          return;
        }

        // ── Score each route based on danger zone overlap ─────────────────────
        // A route's safety score = 100 minus penalty for each danger zone it passes through.
        // We sample ~every 100m along the route and check if any sample point is
        // inside a danger zone circle. Each zone adds a severity penalty.
        const SEVERITY_PENALTY: Record<string, number> = { high: 30, medium: 15, low: 6 };

        const currentDangerZones = dangerZones;

        const scoredRoutes = data.routes.map((route: any, idx: number) => {
          const coords: [number, number][] = route.geometry.coordinates.map(
            ([lng, lat]: [number, number]) => [lat, lng] as [number, number]
          );

          // Sample the route — take every Nth coordinate so we check ~100m intervals
          const step = Math.max(1, Math.floor(coords.length / 80));
          const samples: [number, number][] = [];
          for (let i = 0; i < coords.length; i += step) samples.push(coords[i]);

          // Count unique danger zones that this route passes through
          let penalty = 0;
          const hitZones = new Set<string>();
          for (const sample of samples) {
            for (const zone of currentDangerZones) {
              if (hitZones.has(zone.id)) continue;
              const d = distanceBetween(sample, [zone.latitude, zone.longitude]);
              if (d <= zone.radius) {
                hitZones.add(zone.id);
                penalty += SEVERITY_PENALTY[zone.severity] ?? 10;
              }
            }
          }

          const safetyScore = Math.max(0, Math.min(100, 100 - penalty));
          return {
            route,
            coords,
            safetyScore,
            distance: route.distance,
            duration: route.duration,
            altIndex: idx,
          };
        });

        // ── Pick the right route based on preference ──────────────────────────
        // Safest: maximize safetyScore (break ties by distance — prefer shorter)
        // Shortest: minimize distance (the route with the least kilometers)
        let chosen: typeof scoredRoutes[0];

        if (routePreference === 'safest') {
          chosen = scoredRoutes.reduce((best: typeof scoredRoutes[0], r: typeof scoredRoutes[0]) => {
            if (r.safetyScore > best.safetyScore) return r;
            if (r.safetyScore === best.safetyScore && r.distance < best.distance) return r;
            return best;
          });
        } else {
          // shortest: pure minimum distance
          chosen = scoredRoutes.reduce((best: typeof scoredRoutes[0], r: typeof scoredRoutes[0]) =>
            r.distance < best.distance ? r : best
          );
        }

        const { route, coords } = chosen;
        routePathRef.current = coords;

        // ── Parse OSRM steps into NavStep[] ───────────────────────────────────
        const rawSteps: any[] = route.legs?.[0]?.steps ?? [];
        const navSteps: NavStep[] = rawSteps
          .filter((s: any) => s.maneuver?.location)
          .map((s: any) => ({
            location: [s.maneuver.location[1], s.maneuver.location[0]] as [number, number],
            instruction: formatOsrmStep(s),
            distance: s.distance,
          }));
        navStepsRef.current = navSteps;
        passedStepIdxRef.current = 0;

        // ── Route color: green for safe, red for shortest ────────────────────
        const color = routePreference === 'safest' ? '#00c853' : '#ef4444';

        // Draw polyline on map
        routeLayerRef.current = L.polyline(coords, {
          color,
          weight: 6,
          opacity: 0.9,
          lineCap: 'round',
          lineJoin: 'round',
        }).addTo(map);

        map.fitBounds(routeLayerRef.current.getBounds(), { padding: [60, 60] });

        // Show first instruction immediately
        if (navSteps.length > 0 && onProgressUpdate) {
          const totalKm = (route.distance / 1_000).toFixed(1);
          onProgressUpdate({
            turnInstruction: navSteps[0].instruction,
            distanceToTurn: `${totalKm} km total`,
          });
        }

        if (onRouteCalculated) {
          onRouteCalculated({
            distance: route.distance,
            duration: route.duration,
            steps: rawSteps,
            destinationName: (dstCoord as any)?.name,
            safetyScore: chosen.safetyScore,
            alternativesCount: scoredRoutes.length,
            // Danger zones hit by this route
            dangerZonesOnRoute: scoredRoutes
              .find((r: typeof scoredRoutes[0]) => r === chosen)?.altIndex,
          });
        }
      } catch (err) {
        console.error('[MapView] OSRM routing error:', err);
      }
    };

    drawRoute();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, destination, routePreference, isNavigating]);

  // ── 5. Real-time navigation driven by ACTUAL GPS position ───────────────────
  //
  //  ❌ OLD: requestAnimationFrame loop moving a dot at a fixed speed (fake/simulation).
  //  ✅ NEW: Triggered every time the user's real GPS coordinates change.
  //          Finds the nearest upcoming OSRM step, calculates real distance,
  //          and shows accurate turn instructions.
  //
  useEffect(() => {
    const L = leafletRef.current;
    const map = mapInstanceRef.current;

    // Remove nav marker when navigation stops
    if (!isNavigating) {
      if (navMarkerRef.current) { navMarkerRef.current.remove(); navMarkerRef.current = null; }
      return;
    }

    if (!L || !map || latitude == null || longitude == null) return;

    const userPos: [number, number] = [latitude, longitude];

    // ── Create / move the blue pulsing navigation marker at REAL GPS position ──
    if (!navMarkerRef.current) {
      const icon = L.divIcon({
        className: '',
        html: `
          <div style="position:relative;width:26px;height:26px;">
            <div class="leaflet-pulse-ring"></div>
            <div style="
              position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
              width:14px;height:14px;
              background:#4285F4;
              border:2.5px solid #fff;
              border-radius:50%;
              box-shadow:0 0 10px rgba(66,133,244,0.85);
            "></div>
          </div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });
      navMarkerRef.current = L.marker(userPos, { icon, zIndex: 1000 }).addTo(map);
    } else {
      navMarkerRef.current.setLatLng(userPos);
    }

    // ── Pan to follow the user ──────────────────────────────────────────────
    if (followUser) {
      map.setView(userPos, Math.max(map.getZoom(), 16), { animate: true });
    }

    const path = routePathRef.current;
    const steps = navStepsRef.current;

    // ── Check arrival ───────────────────────────────────────────────────────
    if (path.length > 0) {
      const distToEnd = distanceBetween(userPos, path[path.length - 1]);
      if (distToEnd < 25) {
        if (onProgressUpdate) onProgressUpdate({ turnInstruction: '✅ You have arrived!', distanceToTurn: '0m' });
        return;
      }
    }

    // ── OSRM step-based navigation (primary, most accurate) ─────────────────
    if (steps.length > 0) {
      // Advance past any steps we have already reached (within 20 m)
      while (
        passedStepIdxRef.current < steps.length - 1 &&
        distanceBetween(userPos, steps[passedStepIdxRef.current].location) < 20
      ) {
        passedStepIdxRef.current++;
      }

      const idx = passedStepIdxRef.current;
      const nextStep = steps[idx];

      if (nextStep) {
        const dist = distanceBetween(userPos, nextStep.location);
        const distLabel = dist < 1000 ? `${Math.round(dist)}m` : `${(dist / 1_000).toFixed(1)}km`;

        if (onProgressUpdate) {
          onProgressUpdate({ turnInstruction: nextStep.instruction, distanceToTurn: distLabel });
        }
        return;
      }
    }

    // ── Geometry-based fallback (if OSRM steps unavailable) ─────────────────
    if (path.length >= 2) {
      const result = geometryInstruction(userPos, path);
      if (onProgressUpdate) onProgressUpdate(result);
    }
  }, [latitude, longitude, isNavigating, followUser]); // ← Runs on REAL GPS change, not animation frame

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        .leaflet-pulse-ring {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 34px; height: 34px;
          border-radius: 50%;
          border: 3px solid rgba(66, 133, 244, 0.65);
          animation: lp-pulse 1.6s ease-out infinite;
          pointer-events: none;
        }
        @keyframes lp-pulse {
          0%   { transform: translate(-50%,-50%) scale(0.4); opacity: 1; }
          100% { transform: translate(-50%,-50%) scale(2.2); opacity: 0; }
        }
        .leaflet-routing-container { display: none !important; }
        .leaflet-control-attribution { font-size: 9px !important; }
      `}</style>

      <div className={`relative w-full ${height}`}>
        <div ref={mapRef} className="h-full w-full" style={{ background: '#e8e0d8' }} />

        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-50">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-green-400 border-t-transparent mb-3" />
            <p className="text-white text-sm font-medium tracking-wide">Loading Map…</p>
          </div>
        )}
      </div>
    </>
  );
}
