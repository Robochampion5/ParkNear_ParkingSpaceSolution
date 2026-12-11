"use client";

import { useState } from 'react';
import { notifyStore } from '@/lib/store';

const ours = () => Object.keys(localStorage).filter((k) => k.startsWith('parknear_') || k === 'cookieConsent');

export default function DataControls() {
  const [message, setMessage] = useState('');

  const exportData = () => {
    const data = Object.fromEntries(ours().map((k) => [k, localStorage.getItem(k)]));
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'parknear-my-data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteData = () => {
    if (!window.confirm('Delete your profile, bookings, listings and preferences from this browser?')) return;
    ours().forEach((k) => localStorage.removeItem(k));
    notifyStore();
    setMessage('Your data has been deleted.');
  };

  return (
    <section className="rounded-xl border border-border p-4 space-y-3">
      <h2 className="text-xl font-semibold text-foreground">Your data</h2>
      <div className="flex gap-3">
        <button onClick={exportData} className="px-4 py-2 rounded-xl border border-border text-sm font-medium">View / export my data</button>
        <button onClick={deleteData} className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-medium">Delete my data</button>
      </div>
      <p aria-live="polite" className="text-sm text-fresh-teal">{message}</p>
    </section>
  );
}
