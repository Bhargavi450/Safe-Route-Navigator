'use client';

import { useGeolocation } from '@/hooks/useGeolocation';
import { Button } from '@/components/ui/button';
import { Phone, MessageSquare, Share2 } from 'lucide-react';

interface QuickActionBarProps {
  className?: string;
}

export default function QuickActionBar({ className = '' }: QuickActionBarProps) {
  const { latitude, longitude } = useGeolocation();

  const locationUrl = latitude && longitude
    ? `https://maps.google.com/?q=${latitude},${longitude}`
    : '';

  const handleCall = () => {
    // Call police
    window.location.href = 'tel:100';
  };

  const handleMessage = () => {
    // Message to contacts
    if (locationUrl) {
      const message = `I need help! My location: ${locationUrl}`;
      window.location.href = `sms:?body=${encodeURIComponent(message)}`;
    }
  };

  const handleShare = async () => {
    if (!locationUrl) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'SafeRoute Location',
          text: 'Check my current location',
          url: locationUrl,
        });
      } catch (error) {
        // User cancelled share
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(locationUrl);
      alert('Location copied to clipboard');
    }
  };

  return (
    <div className={`floating-card p-4 grid grid-cols-3 gap-2 ${className}`}>
      <Button
        onClick={handleCall}
        variant="outline"
        className="quick-action-btn flex-col border-green-700/50 text-green-300 hover:bg-green-600/10"
      >
        <Phone className="w-5 h-5" />
        <span className="text-xs">Police</span>
      </Button>

      <Button
        onClick={handleMessage}
        variant="outline"
        className="quick-action-btn flex-col border-blue-700/50 text-blue-300 hover:bg-blue-600/10"
        disabled={!locationUrl}
      >
        <MessageSquare className="w-5 h-5" />
        <span className="text-xs">Text</span>
      </Button>

      <Button
        onClick={handleShare}
        variant="outline"
        className="quick-action-btn flex-col border-purple-700/50 text-purple-300 hover:bg-purple-600/10"
        disabled={!locationUrl}
      >
        <Share2 className="w-5 h-5" />
        <span className="text-xs">Share</span>
      </Button>
    </div>
  );
}
