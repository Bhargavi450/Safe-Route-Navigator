'use client';

import { useGeolocation } from '@/hooks/useGeolocation';
import { useLocation } from '@/context/LocationContext';
import SafetyBadge from './SafetyBadge';
import { MapPin, Crosshair } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LocationCardProps {
  className?: string;
}

export default function LocationCard({ className = '' }: LocationCardProps) {
  const { latitude, longitude, accuracy, loading, error, requestPermission } =
    useGeolocation();
  const { currentLocation, getSafetyStatus } = useLocation();

  const safetyStatus =
    latitude && longitude ? getSafetyStatus(latitude, longitude) : 'safe';

  if (error && !latitude) {
    return (
      <div className={`floating-card p-4 ${className}`}>
        <p className="text-red-400 text-sm mb-3">{error.message}</p>
        <Button onClick={requestPermission} className="w-full" size="sm">
          <Crosshair className="w-4 h-4 mr-2" />
          Enable Location
        </Button>
      </div>
    );
  }

  return (
    <div className={`floating-card p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-foreground">Current Location</h3>
        {loading && <div className="animate-spin h-4 w-4 border-2 border-accent border-t-transparent rounded-full"></div>}
      </div>

      {/* Coordinates */}
      {latitude && longitude ? (
        <>
          <div className="flex items-start gap-2 mb-3">
            <MapPin className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
            <div className="text-sm">
              <p className="text-muted-foreground">
                {latitude.toFixed(4)}°, {longitude.toFixed(4)}°
              </p>
              {accuracy && (
                <p className="text-xs text-gray-500">Accuracy: ±{accuracy.toFixed(0)}m</p>
              )}
            </div>
          </div>

          {/* Safety Badge */}
          <div className="flex items-center justify-between">
            <SafetyBadge status={safetyStatus} />
            {safetyStatus !== 'safe' && (
              <p className="text-xs text-yellow-400">⚠️ Be cautious</p>
            )}
          </div>
        </>
      ) : (
        <div className="text-center py-4">
          <p className="text-sm text-muted-foreground mb-3">Location not available</p>
          <Button onClick={requestPermission} className="w-full" size="sm">
            <Crosshair className="w-4 h-4 mr-2" />
            Enable Location
          </Button>
        </div>
      )}
    </div>
  );
}
