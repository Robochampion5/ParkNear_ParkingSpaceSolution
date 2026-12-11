import { Facility, facilities } from '@/data/facilities';

export interface Listing extends Facility {
  days: string[];
  start: string;
  end: string;
  paused: boolean;
  autoList: boolean;
  override?: { date: string; open: boolean };
  photo?: string;
}

export const LISTINGS_KEY = 'parknear_listings';
export const NO_LISTINGS: Listing[] = [];
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const dayName = (d: Date) => DAYS[(d.getDay() + 6) % 7];
export const dateKey = (d: Date) => d.toLocaleDateString('en-CA');

/** Whether a listing shows on the map right now (schedule, one-off override, pause). */
export function isLive(l: Listing, now = new Date()) {
  if (l.paused) return false;
  if (l.override?.date === dateKey(now)) return l.override.open;
  const time = now.toTimeString().slice(0, 5);
  if (l.start < l.end) return l.days.includes(dayName(now)) && time >= l.start && time < l.end;
  // overnight window: the early-morning part belongs to the previous day
  const yesterday = new Date(now.getTime() - 86400000);
  return (
    (l.days.includes(dayName(now)) && time >= l.start) ||
    (l.days.includes(dayName(yesterday)) && time < l.end)
  );
}

export const allFacilities = (listings: Listing[], now = new Date()): Facility[] => [
  ...facilities,
  ...listings.filter((l) => isLive(l, now)),
];
