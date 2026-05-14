'use client';

import { useState } from 'react';
import MapView from '@/components/features/MapView';
import { useLocation } from '@/context/LocationContext';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

type RouteMode = 'shortest' | 'safest';

export default function RoutesPage() {
  const [routeMode, setRouteMode] = useState<RouteMode>('safest');
  const { dangerZones } = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border p-4">
        <h1 className="text-2xl font-bold text-foreground mb-4">Safe Routes</h1>

        {/* Route Mode Selector */}
        <div className="flex gap-2">
          <Button
            onClick={() => setRouteMode('shortest')}
            variant={routeMode === 'shortest' ? 'default' : 'outline'}
            className={
              routeMode === 'shortest'
                ? 'bg-accent hover:bg-danger-red-dark'
                : 'border-border'
            }
          >
            Shortest Path
          </Button>
          <Button
            onClick={() => setRouteMode('safest')}
            variant={routeMode === 'safest' ? 'default' : 'outline'}
            className={
              routeMode === 'safest'
                ? 'bg-accent hover:bg-danger-red-dark'
                : 'border-border'
            }
          >
            Safest Path
          </Button>
        </div>
      </div>

      {/* Map with Mode Indicator */}
      <div className="flex-1 relative">
        <MapView showDangerZones={true} height="h-full" />

        {/* Mode Indicator Overlay */}
        <div className="absolute bottom-4 left-4 right-4 floating-card p-4">
          {routeMode === 'shortest' ? (
            <div className="space-y-2">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                Shortest Route
              </h3>
              <p className="text-sm text-muted-foreground">
                This route takes the shortest distance but may pass through areas with higher
                incident reports. Use with caution.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                Safest Route
              </h3>
              <p className="text-sm text-muted-foreground">
                This route prioritizes safety by avoiding known danger zones, even if it&apos;s
                longer.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Danger Zones Summary */}
      {dangerZones.length > 0 && (
        <div className="bg-card border-t border-border p-4 max-h-40 overflow-y-auto">
          <h3 className="font-semibold text-foreground mb-3">Reported Zones ({dangerZones.length})</h3>
          <div className="space-y-2">
            {dangerZones.map((zone) => (
              <div
                key={zone.id}
                className={`p-2 rounded border ${
                  zone.severity === 'high'
                    ? 'bg-red-900/20 border-red-700/50'
                    : zone.severity === 'medium'
                      ? 'bg-yellow-900/20 border-yellow-700/50'
                      : 'bg-green-900/20 border-green-700/50'
                }`}
              >
                <p className="text-sm font-medium text-foreground">{zone.reason}</p>
                <p className="text-xs text-muted-foreground">{zone.reports} reports</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
