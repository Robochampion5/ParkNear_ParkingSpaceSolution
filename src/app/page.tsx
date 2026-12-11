"use client";

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import RenterDashboard from '@/components/renter-dashboard';
import HostDashboard from '@/components/host-dashboard';
import AdminDashboard from '@/components/admin-dashboard';
import HandoffDemo from '@/components/handoff-demo';
import Landing from '@/components/landing';

function Content() {
  const params = useSearchParams();
  const role = params.get('role');
  const view =
    params.get('view') === 'handoffs' ? <HandoffDemo />
    : role === 'Renter' ? <RenterDashboard />
    : role === 'Host' ? <HostDashboard />
    : role === 'Admin' ? <AdminDashboard />
    : null;

  return view ? <div className="max-w-6xl mx-auto">{view}</div> : <Landing />;
}

export default function Home() {
  return (
    <Suspense fallback={<Landing />}>
      <Content />
    </Suspense>
  );
}
