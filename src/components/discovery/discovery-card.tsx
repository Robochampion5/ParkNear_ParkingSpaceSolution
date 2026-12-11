import { Facility } from '@/data/facilities';
import { MapPin, Star, Umbrella, Shield, Zap, ArrowRight, Heart, ShieldCheck } from 'lucide-react';

export type NearbyFacility = Facility & {
  distanceMeters: number;
  walkMinutes: number;
  available: number;
  availableEv: number;
};

interface Props {
  f: NearbyFacility;
  onBook: (f: NearbyFacility) => void;
  favorite: boolean;
  onFavorite: () => void;
  /** Suggested alternative when this facility is full. */
  alternative?: NearbyFacility;
}

export function DiscoveryCard({ f, onBook, favorite, onFavorite, alternative }: Props) {
  const full = f.available === 0;
  const ratio = f.available / f.totalSpots;
  const [label, color] = full
    ? ['Full', 'bg-deep-navy/10 text-deep-navy']
    : ratio >= 0.25
      ? ['High availability', 'bg-fresh-teal/15 text-fresh-teal']
      : ['Filling fast', 'bg-warm-amber/20 text-amber-700'];

  return (
    <article className="bg-card rounded-2xl border border-border/60 shadow-sm hover:shadow-lg transition-shadow p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${color}`}>{label}</span>
          <h3 className="text-lg font-bold text-deep-navy mt-1">{f.name}</h3>
          <p className="text-xs text-muted-foreground capitalize">{f.type} · {f.address}</p>
        </div>
        <button onClick={onFavorite} aria-pressed={favorite} aria-label={favorite ? `Unsave ${f.name}` : `Save ${f.name}`} className="p-2 rounded-full hover:bg-muted">
          <Heart className={`w-4 h-4 ${favorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-deep-navy/90">
        <span className="font-semibold">₹{f.pricePerHour}/hr</span>
        <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-action-blue" />{f.distanceMeters}m · {f.walkMinutes} min walk</span>
        <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-warm-amber text-warm-amber" />{f.rating ? f.rating.toFixed(1) : 'New'}</span>
        <span className="flex items-center gap-1" title="Was the spot available as scheduled?"><ShieldCheck className="w-4 h-4 text-fresh-teal" />Reliability {f.reliability.toFixed(1)}</span>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="font-semibold text-deep-navy">{f.available} spots available ({f.availableEv} EV)</span>
        {f.covered && <span className="inline-flex items-center gap-1"><Umbrella className="w-3 h-3" />Covered</span>}
        {f.secure && <span className="inline-flex items-center gap-1"><Shield className="w-3 h-3" />Secure</span>}
        {f.evSpots > 0 && <span className="inline-flex items-center gap-1 text-green-700 font-semibold"><Zap className="w-3 h-3" />EV charging</span>}
      </div>

      {full ? (
        <div className="rounded-xl bg-warm-amber/10 border border-warm-amber/30 p-3 text-xs space-y-2">
          <p className="text-deep-navy">This facility is full.</p>
          {alternative && (
            <button onClick={() => onBook(alternative)} className="w-full py-2 rounded-lg bg-action-blue text-white font-medium">
              Book next nearest: {alternative.name} ({alternative.distanceMeters}m)
            </button>
          )}
        </div>
      ) : (
        <button onClick={() => onBook(f)} className="w-full py-3 rounded-xl bg-deep-navy text-white font-medium text-sm hover:bg-deep-navy/90 active:scale-[0.99] transition flex items-center justify-center gap-2">
          Book spot <ArrowRight className="w-4 h-4" />
        </button>
      )}
    </article>
  );
}
