"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, CheckCircle2, Navigation, ShieldCheck } from 'lucide-react';
import type { NearbyFacility } from './discovery/discovery-card';
import { BOOKINGS_KEY, NO_BOOKINGS, BUFFER_MINUTES, OVERSTAY_LIMIT, Booking, formatWindow } from '@/lib/bookings';
import { directionsUrl } from '@/lib/geo';
import { useStored } from '@/lib/store';

interface Props {
  facility: NearbyFacility;
  onClose: () => void;
  onViewBookings: () => void;
}

export interface Profile {
  name: string;
  vehicle: string;
  idLast4: string;
}
export const PROFILE_KEY = 'parknear_profile';

const input = 'w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm';
const primary = 'w-full py-3 rounded-xl bg-action-blue text-white font-semibold text-sm hover:brightness-110 disabled:opacity-50';

/** Deterministic QR-style placeholder derived from the booking id (not a scannable code). */
function PassPattern({ seed }: { seed: string }) {
  let h = 7;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (
    <svg viewBox="0 0 11 11" className="w-32 h-32 text-foreground" fill="currentColor" role="img" aria-label="Digital parking pass">
      {Array.from({ length: 121 }, (_, i) => {
        h = (h * 1103515245 + 12345) >>> 0;
        return (h >>> 16) & 1 ? <rect key={i} x={i % 11} y={Math.floor(i / 11)} width="1" height="1" /> : null;
      })}
    </svg>
  );
}

export default function BookingModal({ facility, onClose, onViewBookings }: Props) {
  const [bookings, setBookings] = useStored(BOOKINGS_KEY, NO_BOOKINGS);
  const [profile, setProfile] = useStored<Profile | null>(PROFILE_KEY, null);
  const [step, setStep] = useState<'select' | 'verify' | 'confirming' | 'confirmed'>('select');
  const [hours, setHours] = useState(1);
  const [delay, setDelay] = useState(15);
  const [spotType, setSpotType] = useState<'regular' | 'ev'>('regular');
  const [draft, setDraft] = useState<Profile>({ name: '', vehicle: '', idLast4: '' });
  const [consent, setConsent] = useState(false);
  const [booking, setBooking] = useState<Booking | null>(null);

  const restricted = bookings.filter((b) => b.overstayCharge).length >= OVERSTAY_LIMIT;
  const regularLeft = facility.available - facility.availableEv;
  const type = regularLeft > 0 ? spotType : 'ev';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const confirm = () => {
    setStep('confirming');
    setTimeout(() => {
      const start = new Date(Date.now() + delay * 60000);
      const next: Booking = {
        id: `PK-${Math.floor(Math.random() * 90000 + 10000)}`,
        facilityId: facility.id,
        facilityName: facility.name,
        address: facility.address,
        lat: facility.lat,
        lng: facility.lng,
        pricePerHour: facility.pricePerHour,
        hours,
        bookedAt: new Date().toISOString(),
        startAt: start.toISOString(),
        endAt: new Date(start.getTime() + hours * 3600000).toISOString(),
        spotType: type,
        status: 'upcoming',
        needsApproval: restricted,
      };
      setBookings((p) => [next, ...p]);
      setBooking(next);
      setStep('confirmed');
    }, 800);
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile(() => draft);
    confirm();
  };

  return (
    <div className="fixed inset-0 z-[1100] bg-black/70 backdrop-blur-sm flex items-end md:items-center justify-center" onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`Book ${facility.name}`}
        initial={{ y: 200, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl md:rounded-3xl bg-background shadow-2xl p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-foreground">{step === 'confirmed' ? (booking?.needsApproval ? 'Request sent' : 'Booking confirmed') : facility.name}</h2>
            <p className="text-sm text-muted-foreground">{facility.address}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-2 rounded-full hover:bg-muted"><X className="w-5 h-5" /></button>
        </div>

        {step === 'select' && (
          <>
            <dl className="space-y-2 text-sm">
              {[
                ['Price', `₹${facility.pricePerHour}/hr`],
                ['Distance', `${facility.distanceMeters}m · ${facility.walkMinutes} min walk`],
                ['Rating', facility.rating ? `★ ${facility.rating} · reliability ${facility.reliability}` : 'New listing'],
                ['Availability', `${facility.available} spots (${facility.availableEv} EV)`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold text-foreground text-right">{v}</dd></div>
              ))}
            </dl>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-muted-foreground">Arriving
                <select value={delay} onChange={(e) => setDelay(Number(e.target.value))} className={input}>
                  <option value={15}>in 15 minutes</option><option value={30}>in 30 minutes</option><option value={60}>in 1 hour</option><option value={180}>in 3 hours</option>
                </select>
              </label>
              <label className="text-xs text-muted-foreground">Duration
                <select value={hours} onChange={(e) => setHours(Number(e.target.value))} className={input}>
                  {[1, 2, 3, 4, 6, 8].map((h) => <option key={h} value={h}>{h} hr{h > 1 ? 's' : ''}</option>)}
                </select>
              </label>
            </div>
            {facility.availableEv > 0 && regularLeft > 0 && (
              <div className="flex gap-2">
                {(['regular', 'ev'] as const).map((t) => (
                  <button key={t} onClick={() => setSpotType(t)} aria-pressed={type === t} className={`flex-1 py-2 rounded-xl border text-sm font-medium ${type === t ? 'bg-action-blue text-white border-action-blue' : 'border-border text-foreground'}`}>
                    {t === 'ev' ? '⚡ EV spot' : 'Regular spot'}
                  </button>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">A {BUFFER_MINUTES}-minute buffer is held after your slot. Overstay is billed per minute only after it.</p>
            {restricted && <p className="text-xs text-warm-amber">Because of repeated overstays, this booking needs host approval.</p>}
            <div className="flex justify-between items-center"><span className="text-sm text-muted-foreground">Total (demo, no real charge)</span><span className="text-2xl font-bold text-foreground">₹{facility.pricePerHour * hours}</span></div>
            <button onClick={() => (profile ? confirm() : setStep('verify'))} className={primary}>{restricted ? 'Request Booking' : 'Confirm Booking'}</button>
          </>
        )}

        {step === 'verify' && (
          <form onSubmit={verify} className="space-y-3">
            <p className="flex items-center gap-2 text-sm font-medium text-foreground"><ShieldCheck className="w-4 h-4 text-fresh-teal" />One-time verification (demo)</p>
            <input required className={input} placeholder="Full name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <input required className={input} placeholder="Vehicle number, e.g. KA01AB1234" pattern="[A-Za-z]{2}[ \-]?[0-9]{1,2}[ \-]?[A-Za-z]{1,3}[ \-]?[0-9]{4}" value={draft.vehicle} onChange={(e) => setDraft({ ...draft, vehicle: e.target.value.toUpperCase() })} />
            <input required className={input} placeholder="Last 4 digits of ID" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} value={draft.idLast4} onChange={(e) => setDraft({ ...draft, idLast4: e.target.value })} />
            <label className="flex gap-2 text-xs text-muted-foreground">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>I consent to ParkNear using these details, my location during active bookings, and car Bluetooth connect/disconnect events for booking and verification. See the <a href="/privacy" target="_blank" className="underline">Privacy Policy</a>.</span>
            </label>
            <button type="submit" className={primary}>Verify & Confirm</button>
          </form>
        )}

        {step === 'confirming' && (
          <div className="py-8 text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full border-4 border-foreground/20 border-t-action-blue animate-spin" />
            <p className="text-sm text-muted-foreground">Confirming your booking…</p>
          </div>
        )}

        {step === 'confirmed' && booking && (
          <div className="space-y-4 text-center">
            <CheckCircle2 className="w-10 h-10 text-fresh-teal mx-auto" />
            <div className="bg-foreground/5 rounded-2xl p-4 text-sm space-y-1">
              <p className="font-mono font-bold">{booking.id}</p>
              <p>{formatWindow(booking)} · {booking.spotType === 'ev' ? 'EV spot' : 'Regular spot'}</p>
              <p className="font-semibold">₹{booking.pricePerHour * booking.hours}</p>
            </div>
            <div className="flex justify-center"><PassPattern seed={booking.id} /></div>
            <a href={directionsUrl(booking.lat, booking.lng)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 py-3 rounded-xl bg-action-blue text-white font-semibold text-sm"><Navigation className="w-4 h-4" />Navigate</a>
            <button onClick={onViewBookings} className={primary}>View my bookings</button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
