"use client";

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Upload, Sparkles } from 'lucide-react';
import { DESTINATIONS } from '@/lib/geo';
import { DAYS, Listing, LISTINGS_KEY, NO_LISTINGS } from '@/lib/listings';
import { useStored } from '@/lib/store';

const EMPTY = {
  name: '', address: '', area: DESTINATIONS[0].name, type: 'underground lot', capacity: '', ev: false, evCount: '',
  covered: true, secure: true, photo: '', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as string[], start: '18:00', end: '23:00', price: '',
};
const input = 'w-full px-3 py-2.5 rounded-xl border border-input bg-background text-sm';
const primary = 'w-full py-3 rounded-xl bg-action-blue text-white font-medium hover:brightness-110 disabled:opacity-50';
const AVG_HOURS = 3.5;

/** Resize before storing so a phone photo does not blow the localStorage quota. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 480 / bitmap.width);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.75);
}

export default function HostForm() {
  const [, setListings] = useStored(LISTINGS_KEY, NO_LISTINGS);
  const [step, setStep] = useState<'details' | 'pricing'>('details');
  const [form, setForm] = useState(EMPTY);
  const [pricing, setPricing] = useState<{ suggestedPrice: number; reason: string; source: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<typeof EMPTY>) => setForm((p) => ({ ...p, ...patch }));

  const getPrice = async () => {
    setLoading(true);
    setPricing(null);
    try {
      const res = await fetch('/api/gemini-price', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: `${form.address} (${form.area})`, type: form.type, capacity: Number(form.capacity), ev: form.ev }),
      });
      if (!res.ok) throw new Error();
      setPricing(await res.json());
    } catch {
      toast.error('No price suggestion right now. Enter your own price.');
    } finally {
      setLoading(false);
    }
  };

  const publish = () => {
    const area = DESTINATIONS.find((d) => d.name === form.area)!;
    // No geocoder in the demo: place the pin a short random walk from the chosen area.
    const jitter = () => (Math.random() - 0.5) * 0.004;
    const capacity = Number(form.capacity);
    const listing: Listing = {
      id: `h${Date.now()}`,
      name: form.name.trim() || form.address.trim(),
      type: form.type,
      address: form.address.trim(),
      lat: area.lat + jitter(),
      lng: area.lng + jitter(),
      pricePerHour: Number(form.price),
      totalSpots: capacity,
      availableSpots: capacity,
      evSpots: form.ev ? Number(form.evCount) : 0,
      rating: 0,
      reliability: 5,
      covered: form.covered,
      secure: form.secure,
      days: form.days,
      start: form.start,
      end: form.end,
      paused: false,
      autoList: false,
      photo: form.photo || undefined,
    };
    if (!setListings((p) => [listing, ...p])) return toast.error('Could not save. Browser storage is full or blocked.');
    toast.success(`${listing.name} listed. Est. ₹${Math.round(listing.pricePerHour * AVG_HOURS * 30).toLocaleString('en-IN')}/month per spot.`);
    setForm(EMPTY);
    setPricing(null);
    setStep('details');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (step === 'pricing') return publish();
    if (!form.address.trim()) return setError('Address is required.');
    if (form.ev && Number(form.evCount) > Number(form.capacity)) return setError('EV spots cannot exceed capacity.');
    if (form.days.length === 0) return setError('Pick at least one day.');
    if (form.start === form.end) return setError('Start and end time must differ.');
    setError('');
    setStep('pricing');
    getPrice();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <h3 className="text-2xl font-bold text-foreground">List your parking space</h3>
      <ol className="grid grid-cols-2 gap-2 text-sm">
        {(['details', 'pricing'] as const).map((s, i) => (
          <li key={s} aria-current={step === s ? 'step' : undefined} className={`relative pb-2 border-b-4 border-muted ${step === s ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
            {i + 1}. {s === 'details' ? 'Your space' : 'Price'}
            {step === s && <motion.span layoutId="host-step" className="absolute inset-x-0 -bottom-1 h-1 bg-warm-amber" />}
          </li>
        ))}
      </ol>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} className="absolute left-[-9999px]" />

      {step === 'details' ? (
        <>
          <input className={input} aria-label="Facility name" placeholder="Facility name (optional)" maxLength={60} value={form.name} onChange={(e) => set({ name: e.target.value })} />
          <input className={input} aria-label="Address" placeholder="Address, e.g. 12 Lavelle Road" required maxLength={120} value={form.address} onChange={(e) => set({ address: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-muted-foreground">Area
              <select className={input} value={form.area} onChange={(e) => set({ area: e.target.value })}>{DESTINATIONS.map((d) => <option key={d.name}>{d.name}</option>)}</select>
            </label>
            <label className="text-xs text-muted-foreground">Facility type
              <select className={input} value={form.type} onChange={(e) => set({ type: e.target.value })}>
                <option>underground lot</option><option>office building lot</option><option>mall parking structure</option><option>gated residential lot</option>
              </select>
            </label>
          </div>
          <label className="block text-xs text-muted-foreground">Total spots
            <input type="number" min={1} max={5000} required className={input} value={form.capacity} onChange={(e) => set({ capacity: e.target.value })} />
          </label>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.covered} onChange={(e) => set({ covered: e.target.checked })} />Covered</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.secure} onChange={(e) => set({ secure: e.target.checked })} />Gated/secure</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.ev} onChange={(e) => set({ ev: e.target.checked })} />EV charging</label>
          </div>
          {form.ev && <input type="number" min={1} required className={input} placeholder="Number of EV spots" value={form.evCount} onChange={(e) => set({ evCount: e.target.value })} />}
          <button type="button" onClick={() => fileRef.current?.click()} className="w-full border-2 border-dashed border-border rounded-2xl p-5 text-sm text-muted-foreground hover:border-action-blue/40">
            {form.photo ? <img src={form.photo} alt="Facility preview" className="mx-auto rounded-xl max-h-32" /> : <><Upload className="w-5 h-5 mx-auto mb-1" />Upload photo</>}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) set({ photo: await shrink(file).catch(() => '') });
          }} />
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground mb-1">Recurring availability</legend>
            <div className="flex gap-1.5 flex-wrap">
              {DAYS.map((d) => (
                <button type="button" key={d} aria-pressed={form.days.includes(d)} onClick={() => set({ days: form.days.includes(d) ? form.days.filter((x) => x !== d) : [...form.days, d] })} className={`px-2.5 py-1 rounded-md text-xs font-medium ${form.days.includes(d) ? 'bg-action-blue text-white' : 'bg-muted text-muted-foreground'}`}>{d}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-muted-foreground">Start<input type="time" required className={input} value={form.start} onChange={(e) => set({ start: e.target.value })} /></label>
              <label className="text-xs text-muted-foreground">End<input type="time" required className={input} value={form.end} onChange={(e) => set({ end: e.target.value })} /></label>
            </div>
          </fieldset>
          {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
          <button type="submit" className={primary}>Continue to pricing</button>
        </>
      ) : (
        <>
          <div className="rounded-2xl border border-border bg-action-blue/8 p-4 space-y-2" aria-live="polite">
            <p className="flex items-center gap-2 font-bold text-foreground"><Sparkles className="w-4 h-4 text-warm-amber" />Pricing assistant</p>
            {loading && <p className="text-sm text-muted-foreground animate-pulse">Gemini is thinking…</p>}
            {pricing && (
              <>
                <p className="text-sm text-foreground">{pricing.source === 'gemini' ? '✨ Gemini suggests' : 'Estimate:'} <strong className="text-2xl">₹{pricing.suggestedPrice}/hr</strong></p>
                <p className="text-sm text-foreground/70">{pricing.reason}</p>
                <button type="button" onClick={() => set({ price: String(pricing.suggestedPrice) })} className="px-4 py-2 rounded-xl bg-action-blue text-white text-sm font-medium">Use this price</button>
              </>
            )}
          </div>
          <label className="block text-sm text-muted-foreground">Your price per hour (₹)
            <input type="number" min={5} max={1000} required className={input} value={form.price} onChange={(e) => set({ price: e.target.value })} />
          </label>
          <button type="submit" className={primary}>List space</button>
          <button type="button" onClick={() => setStep('details')} className="w-full text-sm text-muted-foreground underline">Back to details</button>
        </>
      )}
    </form>
  );
}
