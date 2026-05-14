'use client';

import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useSOS } from '@/hooks/useSOS';
import { useState, useEffect } from 'react';
import { AlertTriangle, Phone, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DEFAULT_EMERGENCY_CONTACTS } from '@/utils/emergency-contacts';

export default function EmergencyLoginPage() {
  const router = useRouter();
  const { emergencyAccess } = useAuth();
  const { isTriggered, countdown, isCounting } = useSOS();
  const [isActivating, setIsActivating] = useState(false);

  const handleEmergencyAccess = async () => {
    setIsActivating(true);
    try {
      await emergencyAccess();
      router.push('/dashboard');
    } catch (error) {
      console.error('Emergency access failed:', error);
      setIsActivating(false);
    }
  };

  const handleEmergencyCall = (number: string) => {
    window.location.href = `tel:${number}`;
  };

  const handleEmergencySMS = (number: string) => {
    window.location.href = `sms:${number}?body=I%20need%20help%20urgently.%20Please%20send%20assistance.`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-gray-900 to-black flex flex-col items-center justify-center px-4">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <AlertTriangle className="w-8 h-8 text-accent animate-bounce" />
          <h1 className="text-3xl font-bold text-white">Emergency Access</h1>
        </div>
        <p className="text-gray-300">Quick access to help when you need it most</p>
      </div>

      {/* Main Panic Button */}
      <div className="w-full max-w-sm mb-8">
        <Button
          onClick={handleEmergencyAccess}
          disabled={isActivating}
          className="w-full h-32 rounded-full bg-accent hover:bg-danger-red-dark text-white font-bold text-2xl border-4 border-accent sos-glow flex flex-col items-center justify-center gap-2"
        >
          {isActivating ? (
            <>
              <div className="animate-spin">⚡</div>
              Activating...
            </>
          ) : (
            <>
              <AlertTriangle className="w-12 h-12" />
              <span>PANIC BUTTON</span>
            </>
          )}
        </Button>
        <p className="text-center text-sm text-gray-400 mt-3">
          Tap to enter SafeRoute in emergency mode
        </p>
      </div>

      {/* Quick Emergency Calls */}
      <div className="w-full max-w-sm mb-8">
        <p className="text-white font-semibold mb-3">Quick Emergency Contacts</p>
        <div className="space-y-2">
          {DEFAULT_EMERGENCY_CONTACTS.slice(0, 3).map((contact) => (
            <div key={contact.id} className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 border-green-600/50 text-green-300 hover:bg-green-600/10"
                onClick={() => handleEmergencyCall(contact.number)}
              >
                <Phone className="w-4 h-4 mr-2" />
                {contact.name}
              </Button>
              <Button
                variant="outline"
                className="flex-1 border-blue-600/50 text-blue-300 hover:bg-blue-600/10"
                onClick={() => handleEmergencySMS(contact.number)}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                SMS
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Info Box */}
      <div className="w-full max-w-sm bg-white/5 border border-white/10 rounded-lg p-4 backdrop-blur">
        <h3 className="text-white font-semibold mb-2">What happens when you press the button?</h3>
        <ul className="text-sm text-gray-300 space-y-1">
          <li>✓ You enter SafeRoute emergency mode</li>
          <li>✓ Your location is captured</li>
          <li>✓ Emergency contacts are ready to call</li>
          <li>✓ SOS alerts can be sent to trusted contacts</li>
        </ul>
      </div>

      {/* Back Link */}
      <button
        onClick={() => router.back()}
        className="text-gray-400 hover:text-white mt-6 underline text-sm"
      >
        Back to Home
      </button>
    </div>
  );
}
