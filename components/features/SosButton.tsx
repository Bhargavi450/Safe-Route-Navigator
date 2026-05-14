'use client';

import { useSOS } from '@/hooks/useSOS';
import { useContacts } from '@/hooks/useContacts';
import { useGeolocation } from '@/hooks/useGeolocation';
import { Button } from '@/components/ui/button';
import { Bell, Copy, Check, Phone, MessageSquare, X } from 'lucide-react';
import { useEffect, useRef, useState, useCallback } from 'react';

interface SOSButtonProps {
  className?: string;
  position?: 'floating' | 'fixed' | 'inline';
  size?: 'sm' | 'md' | 'lg';
}

export default function SOSButton({
  className = '',
  position = 'floating',
  size = 'lg',
}: SOSButtonProps) {
  const { isTriggered, countdown, isCounting, triggerSOS, cancelSOS } = useSOS();
  const { contacts } = useContacts();
  const { latitude, longitude } = useGeolocation();
  const [copied, setCopied] = useState(false);
  const [activeContactIdx, setActiveContactIdx] = useState(0);

  // Detect if on a real mobile device
  const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const handleSOSClick = () => {
    if (isTriggered && isCounting) {
      cancelSOS();
      return;
    }
    triggerSOS();
  };

  // Build the location URL
  const locationUrl = latitude && longitude
    ? `https://maps.google.com/?q=${latitude},${longitude}`
    : null;

  const sosMessage = locationUrl
    ? `🚨 SOS! I need help urgently. My live location: ${locationUrl}`
    : `🚨 SOS! I need help urgently. (Location unavailable)`;

  // Build the SMS href for the currently selected contact
  const activeContact = contacts[activeContactIdx] || contacts[0];
  const isIOS = typeof navigator !== 'undefined' && /iPhone|iPad|iPod/.test(navigator.userAgent);
  const smsSeparator = isIOS ? '&' : '?';
  const smsHref = activeContact
    ? `sms:${activeContact.phone}${smsSeparator}body=${encodeURIComponent(sosMessage)}`
    : `sms:${smsSeparator}body=${encodeURIComponent(sosMessage)}`;

  const telHref = `tel:${activeContact?.phone || '112'}`;

  // Copy message to clipboard (desktop fallback)
  const handleCopy = useCallback(async () => {
    const textToCopy = activeContact
      ? `📞 ${activeContact.phone}\n${sosMessage}`
      : sosMessage;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea');
      el.value = textToCopy;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  }, [activeContact, sosMessage]);

  const positionClasses = {
    floating: 'fixed bottom-24 md:bottom-6 left-1/2 transform -translate-x-1/2 z-30',
    fixed: 'sticky bottom-6 left-6 z-30',
    inline: '',
  };

  const sizeClasses = {
    sm: 'h-12 w-12',
    md: 'h-16 w-16',
    lg: 'h-20 w-20',
  };

  return (
    <>
      {/* Main SOS Button */}
      <div className={`${positionClasses[position]} ${className}`}>
        <Button
          onClick={handleSOSClick}
          className={`${sizeClasses[size]} rounded-full bg-red-600 hover:bg-red-700 text-white font-bold shadow-[0_0_15px_rgba(220,38,38,0.5)] transition-all ${isTriggered ? 'animate-pulse' : ''}`}
        >
          {isCounting ? (
            <span className={size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-xl' : 'text-base'}>
              {countdown}
            </span>
          ) : (
            <Bell className={size === 'lg' ? 'w-8 h-8' : size === 'md' ? 'w-6 h-6' : 'w-4 h-4'} />
          )}
        </Button>
      </div>

      {/* Countdown Modal */}
      {isTriggered && isCounting && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000]">
          <div className="bg-gray-900 border-2 border-red-500 rounded-2xl p-8 text-center max-w-xs w-[90%] shadow-2xl">
            <div className="text-7xl font-black text-red-500 mb-4 tabular-nums">{countdown}</div>
            <h2 className="text-xl font-bold text-white mb-2">SOS Triggering…</h2>
            <p className="text-gray-400 mb-6 text-sm">Tap cancel to abort</p>
            <Button
              onClick={cancelSOS}
              variant="outline"
              className="w-full border-red-500 text-red-400 hover:bg-red-500/10 h-12 font-bold"
            >
              <X className="w-4 h-4 mr-2" /> Cancel SOS
            </Button>
          </div>
        </div>
      )}

      {/* SOS Active Modal */}
      {isTriggered && !isCounting && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[1000]">
          <div className="bg-gray-900 border-2 border-red-500 rounded-2xl p-6 max-w-sm w-[92%] shadow-2xl">
            {/* Header */}
            <div className="text-center mb-5">
              <div className="text-5xl mb-3 animate-bounce">🚨</div>
              <h2 className="text-2xl font-black text-red-500">SOS ACTIVE</h2>
              {locationUrl ? (
                <p className="text-green-400 text-xs mt-1">📍 Live location ready</p>
              ) : (
                <p className="text-yellow-400 text-xs mt-1">⚠️ Acquiring GPS…</p>
              )}
            </div>

            {/* Contact Selector (if multiple) */}
            {contacts.length > 1 && (
              <div className="mb-4">
                <p className="text-gray-400 text-xs mb-2 text-center">Select contact:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {contacts.map((c, i) => (
                    <button
                      key={c.id}
                      onClick={() => setActiveContactIdx(i)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                        activeContactIdx === i
                          ? 'bg-red-600 border-red-500 text-white'
                          : 'bg-gray-800 border-gray-600 text-gray-300 hover:border-gray-400'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Info */}
            {activeContact && (
              <div className="bg-gray-800 rounded-xl p-3 mb-4 text-center">
                <p className="text-white font-bold">{activeContact.name}</p>
                <p className="text-gray-400 text-sm font-mono">{activeContact.phone}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              {/* CALL — always a native <a> tag */}
              <a
                href={telHref}
                className="w-full bg-green-600 hover:bg-green-500 active:bg-green-700 text-white h-12 font-bold rounded-xl flex items-center justify-center gap-2 no-underline transition-colors text-base"
              >
                <Phone className="w-5 h-5" />
                Call {activeContact?.name || 'Emergency (112)'}
              </a>

              {/* SMS — native <a> tag on mobile, or copy fallback on desktop */}
              {isMobile ? (
                <a
                  href={smsHref}
                  className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white h-12 font-bold rounded-xl flex items-center justify-center gap-2 no-underline transition-colors text-base"
                >
                  <MessageSquare className="w-5 h-5" />
                  Send SOS SMS
                </a>
              ) : (
                <button
                  onClick={handleCopy}
                  className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white h-12 font-bold rounded-xl flex items-center justify-center gap-2 transition-colors text-base"
                >
                  {copied ? (
                    <><Check className="w-5 h-5" /> Copied! Paste into WhatsApp / SMS</>
                  ) : (
                    <><Copy className="w-5 h-5" /> Copy SOS Message</>
                  )}
                </button>
              )}

              {/* WhatsApp — works on both desktop and mobile */}
              {activeContact && (
                <a
                  href={`https://wa.me/${activeContact.phone.replace(/\D/g, '')}?text=${encodeURIComponent(sosMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white h-12 font-bold rounded-xl flex items-center justify-center gap-2 no-underline transition-colors text-base"
                >
                  💬 WhatsApp {activeContact.name}
                </a>
              )}

              <Button
                onClick={cancelSOS}
                variant="ghost"
                className="w-full text-gray-500 hover:text-white hover:bg-white/5 h-10 rounded-xl"
              >
                Dismiss
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
