"use client";

import { facilities } from '@/data/facilities';
import { BOOKINGS_KEY, NO_BOOKINGS, isOpen, formatWindow } from '@/lib/bookings';
import { DAYS, Listing, LISTINGS_KEY, NO_LISTINGS, dateKey, isLive } from '@/lib/listings';
import { useStored } from '@/lib/store';
import { EmptyListings } from './empty-states';

// Sample listing history so the dashboard has something to show before the first real booking.
const SAMPLE = { facility: facilities[1], today: 2160, week: 15120, occupancy: [60, 75, 80, 70, 90, 35, 20] };

export function HostListings() {
  const [listings, setListings] = useStored(LISTINGS_KEY, NO_LISTINGS);
  const [bookings, setBookings] = useStored(BOOKINGS_KEY, NO_BOOKINGS);
  const update = (id: string, patch: Partial<Listing>) => setListings((p) => p.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-foreground">Your listings</h3>
      {listings.length === 0 && <EmptyListings />}

      {listings.map((l) => {
        const mine = bookings.filter((b) => b.facilityId === l.id && b.status !== 'cancelled');
        const earned = mine.filter((b) => !b.needsApproval).reduce((s, b) => s + b.pricePerHour * b.hours + (b.overstayCharge ?? 0), 0);
        const live = isLive(l);
        const noShows = mine.filter((b) => b.review && !b.review.honored).length;
        const reviews = mine.filter((b) => b.review);
        const reliability = reviews.length ? ((l.reliability * 5 + (reviews.length - noShows) * 5) / (5 + reviews.length)).toFixed(1) : l.reliability.toFixed(1);
        return (
          <article key={l.id} className="bg-card rounded-xl p-4 border border-border/60 space-y-3">
            <div className="flex justify-between items-start gap-2">
              <div className="flex gap-3">
                {l.photo && <img src={l.photo} alt="" className="w-14 h-14 rounded-lg object-cover" />}
                <div>
                  <h4 className="font-semibold text-foreground">{l.name}</h4>
                  <p className="text-xs text-muted-foreground">₹{l.pricePerHour}/hr · {l.totalSpots} spots ({l.evSpots} EV) · {l.days.join(', ')} {l.start}–{l.end}</p>
                  <p className="text-xs text-muted-foreground">Reliability {reliability} / 5 · Earned ₹{earned.toLocaleString('en-IN')}</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 text-xs rounded-full whitespace-nowrap ${live ? 'bg-fresh-teal/20 text-fresh-teal' : 'bg-muted text-muted-foreground'}`}>
                {noShows >= 3 ? 'Suspended' : l.paused ? 'Paused' : live ? 'Live on map' : 'Off schedule'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <button onClick={() => update(l.id, { override: { date: dateKey(new Date()), open: !live }, paused: false })} className="px-3 py-1.5 rounded-lg border border-border font-medium">
                {live ? 'Close for today' : 'Open for today'}
              </button>
              <button onClick={() => update(l.id, { paused: !l.paused })} className="px-3 py-1.5 rounded-lg border border-border font-medium">{l.paused ? 'Resume' : 'Pause'}</button>
              <button onClick={() => setListings((p) => p.filter((x) => x.id !== l.id))} className="px-3 py-1.5 rounded-lg border border-border font-medium text-red-400">Remove</button>
              <label className="flex items-center gap-2"><input type="checkbox" checked={l.autoList} onChange={(e) => update(l.id, { autoList: e.target.checked })} />Auto-list when demand is high</label>
            </div>
            {/* Booking requests */}
            {mine.filter(isOpen).map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/60 p-2 text-xs">
                <span>{b.id} · {formatWindow(b)}</span>
                {b.needsApproval ? (
                  <span className="flex gap-2">
                    <button className="font-semibold text-fresh-teal" onClick={() => setBookings((p) => p.map((x) => (x.id === b.id ? { ...x, needsApproval: false } : x)))}>Approve</button>
                    <button className="font-semibold text-red-400" onClick={() => setBookings((p) => p.map((x) => (x.id === b.id ? { ...x, status: 'cancelled' } : x)))}>Decline</button>
                  </span>
                ) : (
                  <span className="text-fresh-teal font-medium">Confirmed</span>
                )}
              </div>
            ))}
          </article>
        );
      })}

      <div className="bg-card/70 rounded-xl p-4 border border-border/60 space-y-3">
        <p className="text-xs uppercase text-muted-foreground">Sample data</p>
        <div className="flex justify-between text-sm">
          <h4 className="font-semibold text-foreground">{SAMPLE.facility.name}</h4>
          <span>Today ₹{SAMPLE.today.toLocaleString('en-IN')} · Week ₹{SAMPLE.week.toLocaleString('en-IN')}</span>
        </div>
        <p className="text-xs text-muted-foreground">Occupancy this week · Reliability {SAMPLE.facility.reliability} / 5</p>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
          {SAMPLE.occupancy.map((pct, i) => (
            <div key={DAYS[i]} className="rounded-md py-2 text-foreground" style={{ backgroundColor: `rgb(16 185 129 / ${pct / 130})` }}>
              <div className="font-semibold">{DAYS[i]}</div>{pct}%
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
