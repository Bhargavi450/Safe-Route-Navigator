'use client';

import React, { createContext, useContext, useState } from 'react';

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
  radius: number; // in meters
  severity: 'low' | 'medium' | 'high';
  reason: string;
  reports: number;
}

export interface LocationContextType {
  currentLocation: Location | null;
  dangerZones: DangerZone[];
  setCurrentLocation: (location: Location | null) => void;
  addDangerZone: (zone: DangerZone) => void;
  removeDangerZone: (id: string) => void;
  getSafetyStatus: (lat: number, lng: number) => 'safe' | 'caution' | 'danger';
  isLoading: boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

// Mock danger zones for demonstration
const MOCK_DANGER_ZONES: DangerZone[] = [
  {
    id: 'zone_1',
    latitude: 28.6139,
    longitude: 77.2090,
    radius: 500,
    severity: 'high',
    reason: 'Multiple reports of harassment',
    reports: 12,
  },
  {
    id: 'zone_2',
    latitude: 28.6200,
    longitude: 77.2200,
    radius: 300,
    severity: 'medium',
    reason: 'Poor lighting and isolated area',
    reports: 5,
  },
  {
    id: 'zone_3',
    latitude: 28.6050,
    longitude: 77.1950,
    radius: 400,
    severity: 'medium',
    reason: 'Late-night incidents reported',
    reports: 8,
  },
];

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [dangerZones, setDangerZones] = useState<DangerZone[]>(MOCK_DANGER_ZONES);
  const [isLoading, setIsLoading] = useState(false);

  const addDangerZone = (zone: DangerZone) => {
    setDangerZones((prev) => [...prev, zone]);
  };

  const removeDangerZone = (id: string) => {
    setDangerZones((prev) => prev.filter((zone) => zone.id !== id));
  };

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371000; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const getSafetyStatus = (lat: number, lng: number): 'safe' | 'caution' | 'danger' => {
    let maxSeverity = 'safe';

    for (const zone of dangerZones) {
      const distance = calculateDistance(lat, lng, zone.latitude, zone.longitude);
      if (distance <= zone.radius) {
        if (zone.severity === 'high') {
          return 'danger';
        }
        if (zone.severity === 'medium' && maxSeverity !== 'danger') {
          maxSeverity = 'caution';
        }
      }
    }

    return maxSeverity as 'safe' | 'caution' | 'danger';
  };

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
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
