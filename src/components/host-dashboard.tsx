"use client";

import { useCallback } from 'react';
import { toast } from 'sonner';
import HostForm from './host-form';
import { HostListings } from './host-listings';
import DemandAlert from './demand-alert';
import { LISTINGS_KEY, NO_LISTINGS, dateKey, isLive } from '@/lib/listings';
import { useStored } from '@/lib/store';

export default function HostDashboard() {
  const [listings, setListings] = useStored(LISTINGS_KEY, NO_LISTINGS);
  const idle = listings.filter((l) => !isLive(l));

  const openIdle = useCallback(
    (autoOnly: boolean) => {
      let opened = 0;
      setListings((p) =>
        p.map((l) => {
          if (isLive(l) || (autoOnly && (!l.autoList || l.paused))) return l;
          opened++;
          return { ...l, paused: false, override: { date: dateKey(new Date()), open: true } };
        }),
      );
      if (opened) toast.success(`${opened} listing${opened > 1 ? 's' : ''} opened for today's demand.`);
    },
    [setListings],
  );
  const autoList = useCallback(() => openIdle(true), [openIdle]);

  return (
    <div className="space-y-6">
      <DemandAlert idleSpaces={idle.reduce((s, l) => s + l.totalSpots, 0) || 14} onAlert={autoList}>
        {idle.length > 0 && (
          <button onClick={() => openIdle(false)} className="px-4 py-2 rounded-xl bg-action-blue text-white text-sm font-medium">Open my idle listings for today</button>
        )}
      </DemandAlert>
      <div className="grid gap-6 lg:grid-cols-[380px_1fr] items-start">
        <div className="bg-card rounded-xl p-5 border border-border/50"><HostForm /></div>
        <div className="bg-card/50 rounded-xl p-5 border border-border/50"><HostListings /></div>
      </div>
    </div>
  );
}
