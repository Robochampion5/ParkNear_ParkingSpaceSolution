"use client";

import { useState } from 'react';
import { toast } from 'sonner';
import { Clock, Navigation, LifeBuoy, Bluetooth } from 'lucide-react';
import { EmptyBookings } from './empty-states';
import type { NearbyFacility } from './discovery/discovery-card';
import { BOOKINGS_KEY, NO_BOOKINGS, Booking, isOpen, formatWindow, overstayCharge } from '@/lib/bookings';
import { directionsUrl } from '@/lib/geo';
import { useStored } from '@/lib/store';

const btn = 'px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-deep-navy hover:bg-muted';

function Review({ onSubmit }: { onSubmit: (r: NonNullable<Booking['review']>) => void }) {
  const [stars, setStars] = useState(5);
  const [honored, setHonored] = useState(true);
  const [comment, setComment] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit({ stars, honored, comment }); }} className="space-y-2 border-t border-border pt-3">
      <div className="flex gap-1" role="group" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} onClick={() => setStars(n)} aria-label={`${n} stars`} className={`text-xl ${n <= stars ? 'text-warm-amber' : 'text-border'}`}>★</button>
        ))}
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={honored} onChange={(e) => setHonored(e.target.checked)} />The spot was available as scheduled</label>
      <input value={comment} onChange={(e) => setComment(e.target.value)} maxLength={200} placeholder="Comment (optional)" className="w-full px-3 py-2 rounded-lg border border-input text-xs" />
      <button className={btn}>Submit review</button>
    </form>
  );
}

export default function BookingHistory({ nearby }: { nearby: NearbyFacility[] }) {
  const [bookings, setBookings] = useStored(BOOKINGS_KEY, NO_BOOKINGS);
  const update = (id: string, patch: Partial<Booking>) =>
    setBookings((p) => p.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  if (bookings.length === 0) return <EmptyBookings />;

  const checkOut = (b: Booking) => {
    const charge = overstayCharge(b);
    update(b.id, { status: 'completed', overstayCharge: charge || undefined });
    toast(charge ? `Checked out. Overstay charge ₹${charge} (demo).` : 'Checked out on time. No extra charge.');
  };

  const extend = (b: Booking) => {
    update(b.id, { hours: b.hours + 0.5, endAt: new Date(new Date(b.endAt).getTime() + 30 * 60000).toISOString() });
    toast(`Extended by 30 min (+₹${Math.round(b.pricePerHour / 2)}).`);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 items-start">
      {bookings.map((b) => {
        const alt = nearby.find((f) => f.id !== b.facilityId && f.available > 0);
        return (
          <article key={b.id} className="bg-card rounded-2xl border border-border/60 shadow-sm p-5 space-y-3">
            <div className="flex justify-between items-start gap-2">
              <h3 className="font-bold text-deep-navy">{b.facilityName}</h3>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isOpen(b) ? 'bg-fresh-teal/20 text-fresh-teal' : 'bg-deep-navy/10 text-deep-navy'}`}>
                {b.needsApproval && b.status === 'upcoming' ? 'awaiting host' : b.status}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">{b.id} · {b.address}</p>
            <p className="flex items-center gap-1 text-sm"><Clock className="w-3.5 h-3.5 text-action-blue" />{formatWindow(b)}</p>

            {/* Receipt */}
            <div className="text-sm">
              <p className="font-semibold text-deep-navy">₹{b.pricePerHour * b.hours + (b.overstayCharge ?? 0)}</p>
              <p className="text-xs text-muted-foreground">{b.hours} hr × ₹{b.pricePerHour}{b.overstayCharge ? ` + ₹${b.overstayCharge} overstay` : ''} · {b.spotType === 'ev' ? 'EV spot' : 'Regular spot'}</p>
            </div>

            {isOpen(b) && (
              <>
                <div className="flex flex-wrap gap-2">
                  {b.status === 'upcoming' ? (
                    <>
                      {!b.needsApproval && <button className={btn} onClick={() => { update(b.id, { status: 'active' }); toast('Checked in.'); }}><Bluetooth className="inline w-3 h-3 mr-1" />Simulate car disconnect (check in)</button>}
                      {(b.needsApproval || new Date(b.startAt).getTime() - Date.now() > 30 * 60000) && (
                        <button className={btn} onClick={() => update(b.id, { status: 'cancelled' })}>Cancel</button>
                      )}
                    </>
                  ) : (
                    <>
                      <button className={btn} onClick={() => checkOut(b)}>Check out</button>
                      <button className={btn} onClick={() => extend(b)}>Extend 30 min</button>
                      <button className={btn} onClick={() => { update(b.id, { runningLateMin: 10 }); toast('Next renter has been told you are running 10 min late.'); }}>Running late</button>
                    </>
                  )}
                </div>
                {b.runningLateMin && <p className="text-xs text-amber-700">You reported running {b.runningLateMin} min late.</p>}
                <div className="flex gap-4 text-xs font-medium">
                  <a href={directionsUrl(b.lat, b.lng)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-action-blue"><Navigation className="w-3 h-3" />Navigate</a>
                  <a href={`mailto:hello@parknnear.in?subject=${encodeURIComponent(`SOS: booking ${b.id}`)}`} className="inline-flex items-center gap-1 text-red-600"><LifeBuoy className="w-3 h-3" />SOS / Support</a>
                  <a href="tel:112" className="text-red-600">Emergency 112</a>
                </div>
                {b.status === 'upcoming' && alt && <p className="text-xs text-muted-foreground">Backup if your spot is still occupied: {alt.name} ({alt.distanceMeters}m).</p>}
              </>
            )}

            {b.status === 'completed' && (b.review
              ? <p className="text-xs text-muted-foreground">Your review: {'★'.repeat(b.review.stars)} {b.review.honored ? '' : '· spot not honored'} {b.review.comment}</p>
              : <Review onSubmit={(review) => update(b.id, { review })} />)}
          </article>
        );
      })}
    </div>
  );
}
