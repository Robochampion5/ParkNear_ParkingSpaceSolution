export type BookingStatus = 'upcoming' | 'active' | 'completed' | 'cancelled';

export interface Booking {
  id: string;
  facilityId: string;
  facilityName: string;
  address: string;
  lat: number;
  lng: number;
  pricePerHour: number;
  hours: number;
  bookedAt: string;
  startAt: string;
  endAt: string;
  spotType: 'regular' | 'ev';
  status: BookingStatus;
  needsApproval?: boolean;
  runningLateMin?: number;
  overstayCharge?: number;
  review?: { stars: number; honored: boolean; comment: string };
}

export const BOOKINGS_KEY = 'parknear_bookings';
export const NO_BOOKINGS: Booking[] = [];

/** Minutes held between consecutive bookings; overstay is billed only past this. */
export const BUFFER_MINUTES = 10;
/** Overstays after which a renter loses instant booking. */
export const OVERSTAY_LIMIT = 2;

export function overstayCharge(b: Booking, now = new Date()) {
  const late = Math.floor((now.getTime() - new Date(b.endAt).getTime()) / 60000) - BUFFER_MINUTES;
  return late > 0 ? Math.ceil((late * b.pricePerHour) / 60) : 0;
}

export const isOpen = (b: Booking) => b.status === 'upcoming' || b.status === 'active';

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export const formatWindow = (b: Booking) =>
  `${new Date(b.startAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${formatTime(b.startAt)} – ${formatTime(b.endAt)}`;
