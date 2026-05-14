import { useEffect, useState, useCallback } from 'react';
import { useLocation } from '@/context/LocationContext';

interface GeolocationError {
  code: number;
  message: string;
}

interface UseGeolocationReturn {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  error: GeolocationError | null;
  loading: boolean;
  requestPermission: () => void;
}

export function useGeolocation(): UseGeolocationReturn {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [error, setError] = useState<GeolocationError | null>(null);
  const [loading, setLoading] = useState(false);
  const { setCurrentLocation } = useLocation();

  const handleSuccess = useCallback(
    (position: GeolocationPosition) => {
      const { latitude: lat, longitude: lng, accuracy: acc } = position.coords;
      setLatitude(lat);
      setLongitude(lng);
      setAccuracy(acc);
      setError(null);
      setLoading(false);

      setCurrentLocation({
        latitude: lat,
        longitude: lng,
        accuracy: acc,
        timestamp: position.timestamp,
      });
    },
    [setCurrentLocation]
  );

  const handleError = useCallback((err: GeolocationPositionError) => {
    const errorMessage = {
      1: 'Permission denied. Please enable location access.',
      2: 'Position unavailable. Please try again.',
      3: 'Request timeout. Please check your connection.',
    }[err.code] || 'Unknown error occurred.';

    setError({
      code: err.code,
      message: errorMessage,
    });
    setLoading(false);
  }, []);

  const requestPermission = useCallback(() => {
    if (!navigator.geolocation) {
      setError({
        code: 0,
        message: 'Geolocation is not supported by your browser.',
      });
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  }, [handleSuccess, handleError]);

  // Watch position for continuous updates
  useEffect(() => {
    if (!navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(handleSuccess, handleError, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0, // Always use fresh GPS fix — critical for real-time navigation
    });

    return () => navigator.geolocation.clearWatch(watchId);
  }, [handleSuccess, handleError]);

  return {
    latitude,
    longitude,
    accuracy,
    error,
    loading,
    requestPermission,
  };
}
