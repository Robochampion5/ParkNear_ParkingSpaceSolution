"use client";

import { BOOKINGS_KEY, NO_BOOKINGS } from '@/lib/bookings';
import { LISTINGS_KEY, NO_LISTINGS, allFacilities } from '@/lib/listings';
import { useStored } from '@/lib/store';
import CountUp from './ui/count-up';

const SEEDED_BOOKINGS = 2840; // this month, demo baseline
// Assumption: each booking avoids 15 min of circling at ~1 L petrol/hour; 2.31 kg CO2 per litre.
const LITRES_PER_BOOKING = 0.25;
const KG_CO2_PER_LITRE = 2.31;

export function CityStats() {
  const [bookings] = useStored(BOOKINGS_KEY, NO_BOOKINGS);
  const [listings] = useStored(LISTINGS_KEY, NO_LISTINGS);
  const supply = allFacilities(listings);
  const total = SEEDED_BOOKINGS + bookings.filter((b) => b.status !== 'cancelled').length;
  const litres = total * LITRES_PER_BOOKING;
  const stats = [
    { label: 'Live facilities', value: supply.length },
    { label: 'Bookings this month', value: total },
    { label: 'EV bays', value: supply.reduce((s, f) => s + f.evSpots, 0) },
    { label: 'Fuel saved (est.)', value: Math.round(litres), unit: 'L' },
    { label: 'CO₂ saved (est.)', value: (litres * KG_CO2_PER_LITRE) / 1000, unit: 't', decimals: 1 },
  ];

  return (
    <div className="asphalt rounded-2xl p-6 grid gap-6 grid-cols-2 md:grid-cols-5 text-white">
      {stats.map((s) => (
        <div key={s.label}>
          <div className="font-display text-5xl font-bold leading-none tabular-nums text-fresh-teal">
            <CountUp value={s.value} decimals={s.decimals} />
            {s.unit && <span className="text-2xl text-white/60"> {s.unit}</span>}
          </div>
          <div className="mt-1 text-sm text-white/70">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
