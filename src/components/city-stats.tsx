"use client";

import { BOOKINGS_KEY, NO_BOOKINGS } from '@/lib/bookings';
import { LISTINGS_KEY, NO_LISTINGS, allFacilities } from '@/lib/listings';
import { useStored } from '@/lib/store';

const SEEDED_BOOKINGS = 2840; // this month, demo baseline
// Assumption: each booking avoids 15 min of circling at ~1 L petrol/hour; 2.31 kg CO2 per litre.
const LITRES_PER_BOOKING = 0.25;
const KG_CO2_PER_LITRE = 2.31;

export function CityStats() {
  const [bookings] = useStored(BOOKINGS_KEY, NO_BOOKINGS);
  const [listings] = useStored(LISTINGS_KEY, NO_LISTINGS);
  const supply = allFacilities(listings);
  const total = SEEDED_BOOKINGS + bookings.filter((b) => b.status !== 'cancelled').length;
  const stats = [
    ['Live facilities', supply.length.toLocaleString('en-IN')],
    ['Bookings this month', total.toLocaleString('en-IN')],
    ['EV spots', supply.reduce((s, f) => s + f.evSpots, 0).toLocaleString('en-IN')],
    ['Est. fuel saved', `${Math.round(total * LITRES_PER_BOOKING).toLocaleString('en-IN')} L`],
    ['Est. CO₂ saved', `${((total * LITRES_PER_BOOKING * KG_CO2_PER_LITRE) / 1000).toFixed(1)} t`],
  ];

  return (
    <div className="grid gap-4 grid-cols-2 md:grid-cols-5">
      {stats.map(([label, value]) => (
        <div key={label} className="bg-card rounded-xl p-4 border border-border/50">
          <div className="text-xs font-medium text-muted-foreground mb-1">{label}</div>
          <div className="text-2xl font-bold text-deep-navy">{value}</div>
        </div>
      ))}
    </div>
  );
}
