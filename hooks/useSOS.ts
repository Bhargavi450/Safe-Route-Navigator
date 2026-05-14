import { useState, useCallback, useRef, useEffect } from 'react';
import { useLocation } from '@/context/LocationContext';

interface Contact {
  id: string;
  name: string;
  phone: string;
  email: string;
}

interface UseSOSReturn {
  isTriggered: boolean;
  countdown: number;
  isCounting: boolean;
  triggerSOS: () => void;
  cancelSOS: () => void;
  shareLocation: (contacts: Contact[]) => Promise<void>;
  callEmergency: (number: string) => void;
}

export function useSOS(): UseSOSReturn {
  const [isTriggered, setIsTriggered] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [isCounting, setIsCounting] = useState(false);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const { currentLocation } = useLocation();

  const triggerSOS = useCallback(() => {
    setIsTriggered(true);
    setCountdown(3);
    setIsCounting(true);

    // Start countdown
    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (countdownRef.current) {
            clearInterval(countdownRef.current);
          }
          setIsCounting(false);
          activateSOS();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const cancelSOS = useCallback(() => {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
    }
    setIsTriggered(false);
    setCountdown(3);
    setIsCounting(false);
  }, []);

  const activateSOS = useCallback(() => {
    // Flash screen red
    document.body.classList.add('screen-flash');
    setTimeout(() => document.body.classList.remove('screen-flash'), 500);

    // Try to maximize device volume (on mobile)
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.log('Audio alert not available');
    }

    // Log SOS event
    console.log('[v0] SOS Triggered at', currentLocation);
  }, [currentLocation]);

  const shareLocation = useCallback(
    async (contacts: Contact[]) => {
      // If location isn't ready yet, we still want to send the SOS SMS with whatever we have
      const loc = currentLocation || { latitude: 0, longitude: 0 };
      const locationUrl = loc.latitude === 0 ? "Location pending" : `https://maps.google.com/?q=${loc.latitude},${loc.longitude}`;
      const message = `SOS! I need help urgently. My live location: ${locationUrl}`;
      const phones = contacts.map((c) => c.phone).join(',');

      console.log('[v0] Sharing location with contacts:', {
        location: loc,
        url: locationUrl,
        contacts: contacts.map((c) => c.name),
      });

      // Format SMS url. Note: some devices use ';' instead of ',' for multiple contacts
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const separator = isIOS ? '&' : '?';
      const smsUrl = `sms:${phones}${separator}body=${encodeURIComponent(message)}`;
      
      // Use standard anchor tag injection to bypass popup/redirect blockers
      const link = document.createElement('a');
      link.href = smsUrl;
      link.target = '_self';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      return Promise.resolve();
    },
    [currentLocation]
  );

  const callEmergency = useCallback((number: string) => {
    // Attempt to initiate phone call
    window.location.href = `tel:${number}`;
  }, []);

  // Detect volume button press (hardware event)
  useEffect(() => {
    let volumePressCount = 0;
    let volumeResetTimer: NodeJS.Timeout | null = null;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'VolumeUp' || e.key === 'VolumeDown') {
        volumePressCount++;

        // Clear previous timer
        if (volumeResetTimer) clearTimeout(volumeResetTimer);

        // Check for triple press within 2 seconds
        if (volumePressCount === 3) {
          triggerSOS();
          volumePressCount = 0;
        }

        // Reset counter after 2 seconds
        volumeResetTimer = setTimeout(() => {
          volumePressCount = 0;
        }, 2000);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (volumeResetTimer) clearTimeout(volumeResetTimer);
    };
  }, [triggerSOS]);

  return {
    isTriggered,
    countdown,
    isCounting,
    triggerSOS,
    cancelSOS,
    shareLocation,
    callEmergency,
  };
}
