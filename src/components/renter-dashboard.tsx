"use client";

import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';
import { CalendarDays, Search, Bus, Footprints } from 'lucide-react';
import { MapView } from './map-view';
import { DiscoveryCard, NearbyFacility } from './discovery/discovery-card';
import BookingModal from './booking-modal';
import BookingHistory from './booking-history';
import { EmptySearch } from './empty-states';
import { DESTINATIONS, distanceMeters, walkMinutes } from '@/lib/geo';
import { BOOKINGS_KEY, NO_BOOKINGS, isOpen } from '@/lib/bookings';
import { LISTINGS_KEY, NO_LISTINGS, allFacilities } from '@/lib/listings';
import { useStored } from '@/lib/store';

const NO_FAVORITES: string[] = [];
const SORTS = ['Nearest', 'Cheapest', 'Best Rated'] as const;
const FILTERS = ['Covered', 'EV Charging', 'Secure', 'Saved'] as const;
/** Reviews reporting a dishonoured slot before a listing is auto-suspended. */
const NO_SHOW_LIMIT = 3;

const chip = (on: boolean) =>
  `px-3 py-1.5 rounded-full text-xs font-medium border transition ${on ? 'bg-action-blue text-white border-action-blue' : 'bg-card text-foreground border-border hover:border-foreground/40'}`;

export default function RenterDashboard() {
  const [bookings] = useStored(BOOKINGS_KEY, NO_BOOKINGS);
  const [listings] = useStored(LISTINGS_KEY, NO_LISTINGS);
  const [favorites, setFavorites] = useStored('parknear_favorites', NO_FAVORITES);
  const to = useSearchParams().get('to');
  const [destination, setDestination] = useState(() => DESTINATIONS.find((d) => d.name === to) ?? DESTINATIONS[0]);
  const [query, setQuery] = useState('');
  const [searchError, setSearchError] = useState('');
  const [sort, setSort] = useState<(typeof SORTS)[number]>('Nearest');
  const [filters, setFilters] = useState<string[]>([]);
  const [radius, setRadius] = useState(1000);
  const [maxPrice, setMaxPrice] = useState(100);
  const [selected, setSelected] = useState<NearbyFacility | null>(null);
  const [showBookings, setShowBookings] = useState(false);

  const nearby = useMemo<NearbyFacility[]>(
    () =>
      allFacilities(listings)
        .filter((f) => bookings.filter((b) => b.facilityId === f.id && b.review && !b.review.honored).length < NO_SHOW_LIMIT)
        .map((f) => {
          const meters = distanceMeters(destination, f);
          const mine = bookings.filter((b) => b.facilityId === f.id && isOpen(b));
          const available = Math.max(0, f.availableSpots - mine.length);
          const availableEv = Math.max(0, Math.min(f.evSpots - mine.filter((b) => b.spotType === 'ev').length, available));
          return { ...f, distanceMeters: meters, walkMinutes: walkMinutes(meters), available, availableEv };
        })
        .sort((a, b) => a.distanceMeters - b.distanceMeters),
    [destination, listings, bookings],
  );

  const results = useMemo(() => {
    const list = nearby.filter(
      (f) =>
        f.distanceMeters <= radius &&
        f.pricePerHour <= maxPrice &&
        (!filters.includes('Covered') || f.covered) &&
        (!filters.includes('EV Charging') || f.availableEv > 0) &&
        (!filters.includes('Secure') || f.secure) &&
        (!filters.includes('Saved') || favorites.includes(f.id)),
    );
    if (sort === 'Cheapest') list.sort((a, b) => a.pricePerHour - b.pricePerHour);
    if (sort === 'Best Rated') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [nearby, radius, maxPrice, filters, favorites, sort]);

  // Last-mile fallback: nothing free within walking radius of the destination.
  const lastMile = !nearby.some((f) => f.distanceMeters <= radius && f.available > 0)
    ? nearby.find((f) => f.available > 0)
    : undefined;

  const select = useCallback((f: NearbyFacility) => setSelected(f), []);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    const match = q && DESTINATIONS.find((d) => d.name.toLowerCase().includes(q));
    if (match) {
      setDestination(match);
      setSearchError('');
    } else {
      setSearchError(`Try one of: ${DESTINATIONS.map((d) => d.name).join(', ')}.`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card rounded-xl p-5 border border-border/50 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">Find Parking</h2>
          <button onClick={() => setShowBookings(!showBookings)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-foreground/10 text-foreground font-medium text-sm hover:bg-foreground/20">
            <CalendarDays className="w-4 h-4" />
            {showBookings ? 'Back to search' : `My Bookings (${bookings.filter(isOpen).length})`}
          </button>
        </div>
        {!showBookings && (
          <>
            <form onSubmit={search} className="flex gap-2">
              <input list="destinations" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Destination" placeholder="Where are you going? e.g. UB City" className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-input bg-background text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action-blue/40" />
              <datalist id="destinations">{DESTINATIONS.map((d) => <option key={d.name} value={d.name} />)}</datalist>
              <button className="px-4 rounded-xl bg-action-blue text-white text-sm font-medium inline-flex items-center gap-2 hover:bg-action-blue/90"><Search className="w-4 h-4" />Search</button>
            </form>
            {searchError && <p role="alert" className="text-xs text-red-400">{searchError}</p>}
            <div className="flex flex-wrap gap-2">
              {SORTS.map((s) => <button key={s} onClick={() => setSort(s)} aria-pressed={sort === s} className={chip(sort === s)}>{s}</button>)}
              <span className="w-px bg-border mx-1" />
              {FILTERS.map((f) => (
                <button key={f} onClick={() => setFilters((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]))} aria-pressed={filters.includes(f)} className={chip(filters.includes(f))}>{f}</button>
              ))}
            </div>
            <div className="flex flex-wrap gap-6 text-xs text-muted-foreground">
              <label className="flex items-center gap-2">Within {radius}m
                <input type="range" min={200} max={3000} step={100} value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
              </label>
              <label className="flex items-center gap-2">Up to ₹{maxPrice}/hr
                <input type="range" min={20} max={100} step={5} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
              </label>
            </div>
          </>
        )}
      </div>

      {showBookings ? (
        <BookingHistory nearby={nearby} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] items-start">
          <div className="lg:sticky lg:top-20">
            <MapView destination={destination} facilities={results} radius={radius} onSelect={select} />
          </div>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{results.length} facilities near <strong className="text-foreground">{destination.name}</strong></p>
            {lastMile && (
              <div className="rounded-2xl border border-action-blue/30 bg-action-blue/8 p-4 space-y-3 text-sm">
                <p className="font-semibold text-foreground">No free spot within {radius}m. Park a bit further and connect.</p>
                <p>{lastMile.name} — {(lastMile.distanceMeters / 1000).toFixed(1)} km from {destination.name}, ₹{lastMile.pricePerHour}/hr</p>
                <p className="flex items-center gap-2 text-xs"><Bus className="w-4 h-4" />Partner e-rickshaw: ~{Math.max(3, Math.round(lastMile.distanceMeters / 250))} min, about ₹{Math.round(15 + lastMile.distanceMeters / 100)}</p>
                <p className="flex items-center gap-2 text-xs"><Footprints className="w-4 h-4" />Or walk {lastMile.walkMinutes} min</p>
                <button onClick={() => select(lastMile)} className="w-full py-2.5 rounded-xl bg-action-blue text-white font-medium">Book this spot</button>
              </div>
            )}
            {results.length === 0 && !lastMile && <EmptySearch />}
            {results.map((f) => (
              // Cards glide to their new place when the sort or filters change.
              <motion.div key={f.id} layout="position" transition={{ type: 'spring', stiffness: 350, damping: 34 }}>
              <DiscoveryCard
                f={f}
                onBook={select}
                favorite={favorites.includes(f.id)}
                onFavorite={() => setFavorites((p) => (p.includes(f.id) ? p.filter((x) => x !== f.id) : [...p, f.id]))}
                alternative={f.available === 0 ? nearby.find((x) => x.available > 0 && x.id !== f.id) : undefined}
              />
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {selected && <BookingModal key={selected.id} facility={selected} onClose={() => setSelected(null)} onViewBookings={() => { setSelected(null); setShowBookings(true); }} />}
    </div>
  );
}
