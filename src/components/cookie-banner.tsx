"use client";

import { useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) setVisible(true);
    setAccepted(consent === 'accepted');
  }, []);

  const accept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setAccepted(true);
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem('cookieConsent', 'declined');
    setVisible(false);
  };

  // Analytics loads only after consent.
  if (!visible) return accepted ? <Analytics /> : null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[1050] bg-card/95 text-white backdrop-blur-md shadow-2xl border-t border-white/10 px-4 py-4 md:px-8 md:py-5 animate-in slide-in-from-bottom-4 duration-300">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex-1">
          <h4 className="font-bold text-sm md:text-base mb-1">Cookie Preferences</h4>
          <p className="text-xs md:text-sm text-white/70 leading-relaxed max-w-2xl">
            Bookings and listings are saved in your browser. If you accept, we also load anonymous usage analytics. Declining keeps every booking feature.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={decline}
            className="px-4 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:text-white hover:bg-white/10 border border-white/20 transition-colors"
          >
            Decline
          </button>
          <button
            onClick={accept}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-action-blue text-white hover:brightness-110 shadow-lg shadow-black/20 transition-colors"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
