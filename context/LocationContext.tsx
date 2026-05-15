'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';

export interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: number;
  address?: string;
}

export interface DangerZone {
  id: string;
  latitude: number;
  longitude: number;
  radius: number;
  severity: 'low' | 'medium' | 'high';
  reason: string;
  reports: number;
  /** uid of who submitted — undefined for seed zones */
  submittedBy?: string;
  createdAt?: number;
}

export interface LocationContextType {
  currentLocation: Location | null;
  dangerZones: DangerZone[];
  setCurrentLocation: (location: Location | null) => void;
  addDangerZone: (zone: Omit<DangerZone, 'id'> & { id?: string }) => Promise<void>;
  removeDangerZone: (id: string) => Promise<void>;
  getSafetyStatus: (lat: number, lng: number) => 'safe' | 'caution' | 'danger';
  isLoading: boolean;
  refreshDangerZones: () => void;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

// ── Seed zones shown only when Firestore has no data ─────────────────────────
const SEED_DANGER_ZONES: DangerZone[] = [
  { id: 'seed_1', latitude: 28.6139, longitude: 77.2090, radius: 500, severity: 'high',   reason: 'Multiple reports of harassment', reports: 12 },
  { id: 'seed_2', latitude: 28.6200, longitude: 77.2200, radius: 300, severity: 'medium', reason: 'Poor lighting and isolated area',  reports: 5  },
  { id: 'seed_3', latitude: 28.6050, longitude: 77.1950, radius: 400, severity: 'medium', reason: 'Late-night incidents reported',     reports: 8  },
];

const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  // Start with seeds while Firestore loads
  const [dangerZones, setDangerZones]         = useState<DangerZone[]>(SEED_DANGER_ZONES);
  const [isLoading, setIsLoading]             = useState(true);

  // ── Real-time Firestore listener ───────────────────────────────────────────
  useEffect(() => {
    const q = query(
      collection(db, 'danger_reports'),
      orderBy('createdAt', 'desc'),
      limit(300)
    );

    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const zones: DangerZone[] = snapshot.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id:          docSnap.id,
            latitude:    Number(d.latitude),
            longitude:   Number(d.longitude),
            radius:      d.radius ?? 300,
            severity:    (d.severity as DangerZone['severity']) ?? 'medium',
            reason:      d.reason ?? d.description ?? 'Reported unsafe area',
            reports:     d.reports ?? 1,
            submittedBy: d.submittedBy ?? undefined,
            createdAt:   d.createdAt?.toMillis?.() ?? Date.now(),
          };
        });

        // If Firestore has real data, use it; otherwise fall back to seeds
        setDangerZones(zones.length > 0 ? zones : SEED_DANGER_ZONES);
        setIsLoading(false);
      },
      (err) => {
        console.warn('[LocationContext] Firestore error, using seeds:', err.message);
        setIsLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // ── Also try backend API as supplementary source ───────────────────────────
  // (harmless if backend is offline — Firestore already covers this)
  const fetchFromBackend = useCallback(async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
      const res = await fetch(`${API_URL}/report/all`, { signal: AbortSignal.timeout(4000) });
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) return;

      const backendZones: DangerZone[] = data.map((r: any) => ({
        id:        `backend_${r.id}`,
        latitude:  parseFloat(r.latitude),
        longitude: parseFloat(r.longitude),
        radius:    300,
        severity:  r.severity ?? 'medium',
        reason:    r.description ?? 'Reported unsafe area',
        reports:   1,
      }));

      // Merge backend zones with current Firestore zones (no duplicates by id prefix)
      setDangerZones((prev) => {
        const ids = new Set(prev.map((z) => z.id));
        const fresh = backendZones.filter((z) => !ids.has(z.id));
        return fresh.length > 0 ? [...prev, ...fresh] : prev;
      });
    } catch {
      // Backend offline — Firestore already has everything
    }
  }, []);

  useEffect(() => { fetchFromBackend(); }, [fetchFromBackend]);

  // ── Add a new danger zone → Firestore (all users see it instantly) ─────────
  const addDangerZone = useCallback(async (zone: Omit<DangerZone, 'id'> & { id?: string }) => {
    try {
      await addDoc(collection(db, 'danger_reports'), {
        latitude:    zone.latitude,
        longitude:   zone.longitude,
        radius:      zone.radius ?? 300,
        severity:    zone.severity,
        reason:      zone.reason,
        reports:     zone.reports ?? 1,
        submittedBy: auth.currentUser?.uid ?? 'anonymous',
        createdAt:   serverTimestamp(),
      });
      // onSnapshot above will automatically update the UI for all users
    } catch (err) {
      console.error('[LocationContext] Failed to save danger zone to Firestore:', err);
      // Fallback: add only locally so the current user still sees it
      setDangerZones((prev) => [
        ...prev,
        { ...zone, id: zone.id ?? `local_${Date.now()}` },
      ]);
    }
  }, []);

  // ── Remove a zone (Firestore + local seeds) ────────────────────────────────
  const removeDangerZone = useCallback(async (id: string) => {
    if (!id.startsWith('seed_') && !id.startsWith('local_') && !id.startsWith('backend_')) {
      try {
        await deleteDoc(doc(db, 'danger_reports', id));
        // onSnapshot will remove it from state automatically
      } catch (err) {
        console.error('[LocationContext] Failed to delete zone:', err);
      }
    } else {
      // Seed / local zone — just remove from local state
      setDangerZones((prev) => prev.filter((z) => z.id !== id));
    }
  }, []);

  const getSafetyStatus = useCallback(
    (lat: number, lng: number): 'safe' | 'caution' | 'danger' => {
      let maxSeverity: 'safe' | 'caution' | 'danger' = 'safe';
      for (const zone of dangerZones) {
        const d = haversineDistance(lat, lng, zone.latitude, zone.longitude);
        if (d <= zone.radius) {
          if (zone.severity === 'high')   return 'danger';
          if (zone.severity === 'medium') maxSeverity = 'caution';
        }
      }
      return maxSeverity;
    },
    [dangerZones]
  );

  return (
    <LocationContext.Provider
      value={{
        currentLocation,
        dangerZones,
        setCurrentLocation,
        addDangerZone,
        removeDangerZone,
        getSafetyStatus,
        isLoading,
        refreshDangerZones: fetchFromBackend,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) throw new Error('useLocation must be used within a LocationProvider');
  return context;
}
