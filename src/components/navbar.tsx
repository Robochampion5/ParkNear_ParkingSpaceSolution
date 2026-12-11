"use client";

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useSearchParams } from 'next/navigation';

const LINKS = [
  { id: 'Renter', label: 'Find parking', href: '/?role=Renter' },
  { id: 'Host', label: 'Host', href: '/?role=Host' },
  { id: 'Admin', label: 'Admin', href: '/?role=Admin' },
  { id: 'handoffs', label: 'Handoffs', href: '/?view=handoffs' },
];

export default function Navbar() {
  const params = useSearchParams();
  const active = params.get('view') ?? params.get('role');

  return (
    <nav className="sticky top-0 z-[1000] border-b border-border bg-background/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          {/* Parking sign */}
          <span className="grid h-8 w-8 place-items-center rounded-md bg-action-blue font-display text-xl font-bold text-white ring-2 ring-white shadow">P</span>
          <span className="font-display text-2xl font-bold text-foreground">ParkNear</span>
        </Link>
        <div className="flex gap-1 rounded-full bg-muted p-1">
          {LINKS.map((l) => (
            <Link key={l.id} href={l.href} aria-current={active === l.id ? 'page' : undefined} className={`relative whitespace-nowrap rounded-full px-3 sm:px-4 py-1.5 text-sm font-semibold transition-colors ${active === l.id ? 'text-white' : 'text-foreground/70 hover:text-foreground'}`}>
              {active === l.id && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-action-blue" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span className="relative">{l.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
