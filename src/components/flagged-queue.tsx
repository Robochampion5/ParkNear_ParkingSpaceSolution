"use client";

import { useStored } from '@/lib/store';
import { BOOKINGS_KEY, NO_BOOKINGS } from '@/lib/bookings';
import { EmptyFlagged } from './empty-states';

type Decision = 'cleared' | 'suspended' | 'blacklisted' | 'approved' | 'rejected';

// Anonymised IDs only. A host with 3+ no-shows in the rolling window is auto-suspended.
const ITEMS = [
  { id: 'host-1042', kind: 'host', title: 'Host H-1042: low reliability', detail: 'MG Road lot · 3 dishonoured slots in 30 days', noShows: 3 },
  { id: 'host-0877', kind: 'host', title: 'Host H-0877: schedule mismatch', detail: 'Lot closed during listed hours · 1 in 30 days', noShows: 1 },
  { id: 'overstay-311', kind: 'dispute', title: 'Overstay dispute', detail: 'Renter R-311 · 24 min past buffer, charge contested', noShows: 0 },
  { id: 'verify-2201', kind: 'verify', title: 'Verification pending', detail: 'New host H-2201 · ID and property proof uploaded', noShows: 0 },
];
const NONE: Record<string, Decision> = {};

export function FlaggedQueue() {
  const [decisions, setDecisions] = useStored('parknear_decisions', NONE);
  const decide = (id: string, d: Decision) => setDecisions((p) => ({ ...p, [id]: d }));
  const [bookings] = useStored(BOOKINGS_KEY, NO_BOOKINGS);
  // Renter reviews reporting a dishonoured slot land in the queue.
  const reported = bookings
    .filter((b) => b.review && !b.review.honored)
    .map((b) => {
      const noShows = bookings.filter((x) => x.facilityId === b.facilityId && x.review && !x.review.honored).length;
      return { id: `review-${b.id}`, kind: 'host', title: `${b.facilityName}: spot not honored`, detail: `Booking ${b.id} · ${noShows} report(s)`, noShows };
    });
  const items = [...reported, ...ITEMS];
  const pending = items.filter((i) => !decisions[i.id]);

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold">Review queue ({pending.length})</h3>
        {pending.length < items.length && <button className="text-xs underline" onClick={() => setDecisions(() => NONE)}>Reset demo</button>}
      </div>
      {pending.length === 0 && <EmptyFlagged />}
      {pending.map((item) => {
        const actions: [string, Decision][] =
          item.kind === 'verify' ? [['Approve', 'approved'], ['Reject', 'rejected']]
          : item.kind === 'host' ? [[item.noShows >= 3 ? 'Reinstate' : 'Dismiss', 'cleared'], ['Suspend', 'suspended'], ['Blacklist', 'blacklisted']]
          : [['Uphold charge', 'approved'], ['Waive', 'cleared']];
        return (
          <div key={item.id} className="bg-card rounded-lg p-4 border border-warm-amber/40 space-y-2">
            <div className="flex justify-between gap-2">
              <h4 className="font-medium text-foreground">{item.title}</h4>
              {item.noShows >= 3 && <span className="text-[11px] font-semibold text-red-400 whitespace-nowrap">Auto-suspended</span>}
            </div>
            <p className="text-sm text-muted-foreground">{item.detail}</p>
            <div className="flex gap-2">
              {actions.map(([label, d]) => (
                <button key={label} onClick={() => decide(item.id, d)} className="px-3 py-1 text-xs rounded-full border border-border font-medium hover:bg-muted">{label}</button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
