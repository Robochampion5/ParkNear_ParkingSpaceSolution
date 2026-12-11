"use client";

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import RenterDashboard from '@/components/renter-dashboard';
import HostDashboard from '@/components/host-dashboard';
import AdminDashboard from '@/components/admin-dashboard';
import HandoffDemo from '@/components/handoff-demo';

const ROLES = ['Renter', 'Host', 'Admin'] as const;

function Landing() {
  return (
    <div className="text-center max-w-3xl mx-auto py-16">
      <h1 className="text-5xl font-bold text-action-blue mb-6">ParkNear</h1>
      <p className="text-2xl font-medium text-muted-foreground mb-4">Book with certainty. Park without circling.</p>
      <p className="text-lg max-w-2xl mx-auto mb-8 text-foreground/80">
        Find organized parking near your destination, see live availability and price, and reserve your spot before you leave.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {ROLES.map((role) => (
          <Link key={role} href={`/?role=${role}`} className={`px-6 py-3 font-medium rounded-xl shadow-sm transition ${role === 'Renter' ? 'bg-action-blue text-white hover:bg-action-blue/90' : 'border border-border bg-card hover:bg-muted'}`}>
            Continue as {role}
          </Link>
        ))}
      </div>
      <div className="mt-12 pt-8 border-t border-border/50">
        <Link href="/?view=handoffs" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-deep-navy/5 text-deep-navy font-medium text-sm border border-border hover:bg-deep-navy/10">
          <Sparkles className="w-4 h-4 text-warm-amber" />Interactive Demo: How Handoffs Work
        </Link>
      </div>
    </div>
  );
}

function Content() {
  const params = useSearchParams();
  const role = ROLES.find((r) => r === params.get('role'));
  const handoffs = params.get('view') === 'handoffs';
  if (!role && !handoffs) return <Landing />;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/50">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">← Home</Link>
          <div className="flex bg-muted/60 p-1 rounded-xl">
            {ROLES.map((r) => (
              <Link key={r} href={`/?role=${r}`} aria-current={role === r ? 'page' : undefined} className={`px-3 py-1.5 text-xs font-semibold rounded-lg ${role === r ? 'bg-card text-deep-navy shadow-sm' : 'text-muted-foreground'}`}>{r}</Link>
            ))}
          </div>
        </div>
        <Link href="/?view=handoffs" className="inline-flex items-center gap-1.5 text-xs font-medium text-deep-navy bg-card border border-border px-3 py-1.5 rounded-lg">
          <Sparkles className="w-3.5 h-3.5 text-warm-amber" />Demo Handoffs
        </Link>
      </div>
      {handoffs ? <HandoffDemo /> : role === 'Renter' ? <RenterDashboard /> : role === 'Host' ? <HostDashboard /> : <AdminDashboard />}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<Landing />}>
      <Content />
    </Suspense>
  );
}
