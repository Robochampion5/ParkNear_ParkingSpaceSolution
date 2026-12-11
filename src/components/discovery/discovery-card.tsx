import { Facility } from '@/data/facilities';
import { Star, Heart, ShieldCheck } from 'lucide-react';
import Spotlight from '@/components/ui/spotlight';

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
  const low = f.available / f.totalSpots < 0.25;
  const tone = full ? 'text-white/50' : low ? 'text-warm-amber' : 'text-fresh-teal';
  const features = [f.covered && 'Covered', f.secure && 'Gated', f.evSpots > 0 && `${f.availableEv} EV bays`].filter(Boolean).join(', ');

  return (
    <Spotlight className="flex overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:border-foreground/40 transition-colors">
      {/* Availability board, like the one at a lot entrance */}
      <div className="asphalt w-24 shrink-0 flex flex-col items-center justify-center text-center py-4">
        <span className={`font-display font-bold leading-none tabular-nums ${full ? 'text-3xl' : 'text-5xl'} ${tone}`}>{full ? 'Full' : f.available}</span>
        {!full && <span className="text-xs text-white/60">bays free</span>}
      </div>

      <div className="flex-1 min-w-0 p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-2xl font-semibold leading-tight text-foreground">{f.name}</h3>
            <p className="text-sm text-muted-foreground"><span className="inline-block first-letter:uppercase">{f.type}</span>, {f.walkMinutes} min walk ({f.distanceMeters}m)</p>
          </div>
          <button onClick={onFavorite} aria-pressed={favorite} aria-label={favorite ? `Unsave ${f.name}` : `Save ${f.name}`} className="p-1.5 rounded-full hover:bg-muted">
            <Heart className={`w-4 h-4 ${favorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground'}`} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground/80">
          <span className="flex items-center gap-1"><Star className="w-4 h-4 fill-warm-amber text-warm-amber" />{f.rating ? f.rating.toFixed(1) : 'New'}</span>
          <span className="flex items-center gap-1" title="Was the spot available as scheduled?"><ShieldCheck className="w-4 h-4 text-fresh-teal" />{f.reliability.toFixed(1)} reliable</span>
          {features && <span className="text-muted-foreground">{features}</span>}
        </div>

        <div className="flex items-end justify-between gap-3 pt-1">
          <p className="font-display text-3xl font-bold text-foreground">₹{f.pricePerHour}<span className="text-base font-semibold text-muted-foreground"> /hr</span></p>
          {!full && (
            <button onClick={() => onBook(f)} className="rounded-lg bg-action-blue px-5 py-2.5 text-sm font-semibold text-white hover:bg-action-blue active:scale-95 transition">Book bay</button>
          )}
        </div>

        {full && alternative && (
          <button onClick={() => onBook(alternative)} className="w-full rounded-lg bg-action-blue px-3 py-2 text-sm font-semibold text-white">
            Book next nearest: {alternative.name} ({alternative.distanceMeters}m)
          </button>
        )}
      </div>
    </Spotlight>
  );
}
