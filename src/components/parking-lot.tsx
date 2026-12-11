"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { facilities } from '@/data/facilities';

const lot = facilities[0];
/** Bays already taken in the illustration, with their paint colour. */
const PARKED: Record<string, string> = { A1: '#64748b', A2: '#e2e8f0', A5: '#2563eb', B2: '#94a3b8', B3: '#475569', B6: '#cbd5e1' };
const EV = ['A6', 'B1'];

function Car({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 40 76" className="h-[88%] w-auto drop-shadow-[0_6px_6px_rgb(0_0_0/0.45)]" aria-hidden="true">
      <rect x="1" y="14" width="4" height="9" rx="2" fill={color} />
      <rect x="35" y="14" width="4" height="9" rx="2" fill={color} />
      <rect x="4" y="2" width="32" height="72" rx="12" fill={color} />
      <path d="M9 22q11-6 22 0l-2.5 11h-17z" fill="#0b1220" opacity="0.8" />
      <path d="M11.5 54h17l2 9q-10.5 4-21 0z" fill="#0b1220" opacity="0.8" />
      <rect x="9" y="5" width="6" height="3" rx="1.5" fill="#fef3c7" />
      <rect x="25" y="5" width="6" height="3" rx="1.5" fill="#fef3c7" />
    </svg>
  );
}

export default function ParkingLot() {
  const [mine, setMine] = useState('A3');

  const row = (letter: 'A' | 'B') => (
    <div className="grid grid-cols-6">
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const id = `${letter}${n}`;
        const parked = PARKED[id];
        return (
          <button
            key={id}
            type="button"
            disabled={Boolean(parked)}
            onClick={() => setMine(id)}
            aria-pressed={mine === id}
            aria-label={parked ? `Bay ${id}, taken` : `Bay ${id}, free${EV.includes(id) ? ', EV charger' : ''}`}
            className={`relative h-28 sm:h-36 flex items-center justify-center border-l-2 last:border-r-2 border-white/60 ${letter === 'A' ? 'border-t-2 pt-5' : 'border-b-2 pb-5'} enabled:hover:bg-fresh-teal/20 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-warm-amber`}
          >
            <span className={`absolute font-display text-sm text-white/50 ${letter === 'A' ? 'top-1' : 'bottom-1'}`}>{id}</span>
            {EV.includes(id) && mine !== id && <span className="text-xl font-display font-bold text-fresh-teal">⚡ EV</span>}
            {parked && <Car color={parked} />}
            {mine === id && (
              <motion.span
                key={id}
                className={`absolute inset-0 flex items-center justify-center ${letter === 'A' ? 'pt-5' : 'pb-5'}`}
                initial={{ y: letter === 'A' ? '85%' : '-85%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 70, damping: 15, delay: 0.15 }}
              >
                <Car color="#10b981" />
              </motion.span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="asphalt rounded-3xl p-4 sm:p-6 text-white shadow-2xl shadow-deep-navy/30">
      <div className="flex items-end justify-between gap-3 mb-4">
        <p className="font-display text-xl leading-tight">{lot.name}</p>
        <p className="font-display text-fresh-teal text-3xl leading-none tabular-nums">{lot.availableSpots} <span className="text-base">free</span></p>
      </div>
      {row('A')}
      <div className="h-14 flex items-center" aria-hidden="true">
        <div className="w-full border-t-4 border-dashed border-warm-amber/80" />
      </div>
      {row('B')}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/70" aria-live="polite">Bay <strong className="text-white">{mine}</strong> picked at ₹{lot.pricePerHour} an hour. Tap another free bay to move.</p>
        <Link href="/?role=Renter&to=UB%20City" className="rounded-lg bg-warm-amber px-4 py-2 text-sm font-bold text-[#0b1120] hover:brightness-110">Reserve near UB City</Link>
      </div>
    </div>
  );
}
