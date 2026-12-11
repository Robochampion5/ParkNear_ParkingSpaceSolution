import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Barlow, Barlow_Condensed } from 'next/font/google';
import { Suspense } from 'react';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { ToastProvider } from '@/components/toast-provider';
import CookieBanner from '@/components/cookie-banner';

const body = Barlow({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-body' });
const display = Barlow_Condensed({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-display' });

export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#0b1120' };

export const metadata: Metadata = {
  metadataBase: new URL('https://parknnear.vercel.app'),
  title: 'ParkNear — Parking, Reserved.',
  description: 'Book with certainty. Park without circling. Smart parking reservations near UB City, MG Road, Bangalore.',
  keywords: ['parking', 'reservation', 'Bangalore', 'UB City', 'MG Road', 'EV charging', 'smart parking'],
  authors: [{ name: 'ParkNear Team' }],
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' }],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  openGraph: {
    title: 'ParkNear — Parking, Reserved.',
    description: 'Book with certainty. Park without circling. Smart parking reservations near UB City, MG Road.',
    url: 'https://parknnear.vercel.app/',
    siteName: 'ParkNear',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ParkNear — Parking, Reserved.',
    description: 'Book with certainty. Park without circling.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
        <ToastProvider />
        <Suspense fallback={<div className="h-16" />}>
          <Navbar />
        </Suspense>
        <main className="container mx-auto px-4 py-8">{children}</main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}