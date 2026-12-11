"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Search } from 'lucide-react';
import ParkingLot from './parking-lot';
import { DESTINATIONS } from '@/lib/geo';

const STEPS = [
  ['Search where you are headed', 'See every organized lot around it, with walking time, price and free bays.'],
  ['Reserve before you leave', 'Your bay is held, with a ten minute buffer between bookings.'],
  ['Drive straight in', 'Follow directions to the gate. If someone overstays, you are offered the next lot.'],
];

export default function Landing() {
  const router = useRouter();
  const [to, setTo] = useState('');
  const [bays, setBays] = useState(10);
  const monthly = Math.round(bays * 40 * 3.5 * 30);

  const go = (name: string) => router.push(`/?role=Renter&to=${encodeURIComponent(name)}`);

  return (
    <div className="max-w-6xl mx-auto space-y-24 py-4 lg:py-10">
      <section className="grid gap-10 lg:grid-cols-[5fr_7fr] items-center">
        <div className="space-y-6">
          <h1 className="font-display text-6xl sm:text-7xl font-bold leading-[0.95] text-foreground">Park without circling the block</h1>
          <p className="text-lg text-foreground/70 max-w-md">Reserve a bay in a mall, office or gated lot near your destination, before you start the car.</p>
          <form
            onSubmit={(e) => { e.preventDefault(); go(DESTINATIONS.find((d) => d.name.toLowerCase().includes(to.trim().toLowerCase()))?.name ?? DESTINATIONS[0].name); }}
            className="flex gap-2 rounded-2xl bg-card p-2 border border-border shadow-lg shadow-deep-navy/10 focus-within:ring-2 focus-within:ring-action-blue"
          >
            <input list="landing-destinations" value={to} onChange={(e) => setTo(e.target.value)} aria-label="Destination" placeholder="Where are you going?" className="flex-1 min-w-0 bg-transparent px-3 outline-none" />
            <datalist id="landing-destinations">{DESTINATIONS.map((d) => <option key={d.name} value={d.name} />)}</datalist>
            <button className="inline-flex items-center gap-2 rounded-xl bg-action-blue px-5 py-3 font-semibold text-white hover:brightness-110"><Search className="w-4 h-4" />Find parking</button>
          </form>
          <div className="flex flex-wrap gap-2">
            {DESTINATIONS.slice(0, 4).map((d) => (
              <button key={d.name} onClick={() => go(d.name)} className="rounded-full border border-border bg-card px-3 py-1.5 text-sm text-foreground hover:border-action-blue">{d.name}</button>
            ))}
          </div>
        </div>
        <ParkingLot />
      </section>

      <section>
        <h2 className="font-display text-4xl font-bold text-foreground mb-8">From street to bay</h2>
        <ol className="grid gap-8 md:grid-cols-3">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="border-t-4 border-dashed border-warm-amber pt-4">
              <span className="font-display text-5xl font-bold text-foreground/20">{i + 1}</span>
              <h3 className="font-display text-2xl font-semibold text-foreground">{title}</h3>
              <p className="text-sm text-foreground/70 mt-1">{body}</p>
            </li>
          ))}
        </ol>
        <Link href="/?view=handoffs" className="inline-block mt-8 text-sm font-semibold text-blue-400 underline underline-offset-4">Watch how a handoff works</Link>
      </section>

      <section className="curb rounded-3xl bg-card border border-border overflow-hidden">
        <div className="grid gap-8 md:grid-cols-2 p-8 sm:p-10">
          <div>
            <h2 className="font-display text-4xl font-bold text-foreground">Your empty bays can earn after six</h2>
            <p className="text-foreground/70 mt-2">Homes, offices and shops list a lot, set the hours and keep the gate rules.</p>
            <Link href="/?role=Host" className="inline-block mt-5 rounded-xl bg-action-blue px-5 py-3 font-semibold text-white hover:brightness-125">List your space</Link>
          </div>
          <div className="space-y-3">
            <label className="block text-sm text-foreground">Idle bays: <strong>{bays}</strong>
              <input type="range" min={1} max={60} value={bays} onChange={(e) => setBays(Number(e.target.value))} className="w-full mt-2" />
            </label>
            <p className="font-display text-6xl font-bold text-foreground tabular-nums">₹{monthly.toLocaleString('en-IN')}</p>
            <p className="text-sm text-foreground/60">Possible monthly earnings at ₹40 an hour, 3.5 booked hours a day, 30 days. An estimate, not a guarantee.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
