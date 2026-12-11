import type { Metadata } from 'next';
import LegalPage from '@/components/legal-page';

export const metadata: Metadata = { title: 'Terms & Conditions | ParkNear' };

export default function Terms() {
  return (
    <LegalPage
      title="Terms & Conditions"
      updated="11 December 2026"
      sections={[
        ['Bookings', 'Reservations are confirmed on payment. Cancellations must be made at least 30 minutes before the window starts.'],
        ['Overstay', 'A 10-minute buffer follows each slot. Time past the buffer is billed per minute. Repeated overstays remove instant booking.'],
        ['Host listings', 'Hosts must provide accurate capacity, pricing and availability. Three dishonoured slots in a rolling window suspend a listing pending review. ParkNear is a marketplace, not the parking operator.'],
        ['Liability', 'ParkNear is not liable for vehicle damage, theft or overstay disputes. Users agree to follow local parking regulations.'],
        ['Contact', 'terms@parknnear.in · +91 98765 43210'],
      ]}
    />
  );
}
