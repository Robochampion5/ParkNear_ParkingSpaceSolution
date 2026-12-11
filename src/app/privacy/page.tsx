import type { Metadata } from 'next';
import LegalPage from '@/components/legal-page';
import DataControls from '@/components/data-controls';

export const metadata: Metadata = { title: 'Privacy Policy | ParkNear' };

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="11 December 2026"
      sections={[
        ['What we collect', 'Booking details, listing details, name, vehicle number and the last four digits of an ID for verification. Location is used only during active bookings, never as continuous background tracking. Car Bluetooth connect/disconnect events are used for check-in and check-out.'],
        ['Consent and purpose', 'We ask for consent before first booking. Data is used only for booking, verification and anonymized area-level analytics. We do not sell it or use it for unrelated advertising.'],
        ['Where it lives', 'In this demo, your profile, bookings and listings are stored in your own browser. Facility details you enter for pricing are sent to Google Gemini. Anonymous usage analytics load only if you accept them.'],
        ['Admin dashboard', 'Shows aggregated, anonymized data only. No individual identity or precise personal location reaches it.'],
        ['Your rights and retention', 'You can view, export and delete your data below. Verification documents are purged when an account is closed.'],
        ['Grievance contact', 'Data complaints go to the Grievance Officer at privacy@parknnear.in.'],
      ]}
    >
      <DataControls />
    </LegalPage>
  );
}
