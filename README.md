# ParkNear — Parking, Reserved.

**Live demo:** https://parknnear.vercel.app

A demo web app for a Gemini-powered parking marketplace in Indian cities: find organized parking near your destination, book it before you leave, and list idle space to earn from it.

Dark theme only, with signage-style Barlow type.

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Leaflet + OpenStreetMap · Recharts · Framer Motion · Google Gemini

## Run

```bash
npm install
cp .env.example .env.local   # add GEMINI_API_KEY
npm run dev                  # http://localhost:3000
npm run typecheck && npm run build
```

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | No | Server-side key for pricing and demand alerts. Without it the app shows a labelled local estimate. |
| `GEMINI_MODEL` | No | Model override (default `gemini-flash-latest`). |

## Features

**Landing** (`/`): an interactive parking lot (tap a free bay), destination search and a host earnings estimate.

**Renter** (`/?role=Renter`)
- Map of facilities with price, spot count and EV badges; search by destination
- Sort by nearest, cheapest or best rated; filter by covered, EV, secure, saved, distance and price
- Full lots offer the next nearest; a last-mile e-rickshaw fallback appears when nothing is free nearby
- One-time verification, booking, digital pass, navigation
- Check-in, extend, running late, check-out, overstay billing past a 10-minute buffer, reviews

**Host** (`/?role=Host`)
- List a facility with photo, EV spots and a recurring schedule; it shows on the renter map while live
- Pricing suggestion, one-off open/close, pause, auto-list on high demand
- Booking requests, earnings, reliability score

**Admin** (`/?role=Admin`)
- Facility, booking, fuel and CO₂ figures
- Demand alert, heatmap, demand vs supply by area
- Review queue for hosts, disputes and verifications

**Handoff simulation** (`/?view=handoffs`): buffer, running late, reroute, overstay.

## What is real and what is simulated

| Real | Simulated |
|---|---|
| Map, distances, walk times, search over preset destinations | Facility data and availability |
| Gemini pricing and demand alerts (with a key) | Nearby events, historical demand grid, area table |
| Bookings, listings, schedules, reviews (browser localStorage) | Payments, ID verification, accounts |
| Google Maps navigation link | Bluetooth check-in, notifications, e-rickshaw partner |

Data is per browser, so roles share state only on the same device.

## Project layout

```
src/app/          pages, API routes (gemini-price, gemini-demand)
src/components/   landing, renter, host, admin and shared UI
src/components/ui/  spotlight card and count-up effects
src/lib/          browser store, bookings, listings, geo, Gemini client
src/data/         seeded facilities and demand grid
```

## Deploy (Vercel)

Import the repo (or run `vercel --prod`) and set `GEMINI_API_KEY` in the project's environment variables. The API routes need a server, so static export is not supported.

## Demo script (60–90 seconds)

1. **Renter (0:00–0:25):** search "UB City". Show price pins, EV badges and a full lot offering the next nearest. Book, verify once, show the pass. In My Bookings: check in, extend, check out, review.
2. **Last mile (0:25–0:30):** search "Indiranagar".
3. **Host (0:30–0:50):** list a facility, take the pricing suggestion, publish. "Open for today" forces it onto the map outside its schedule.
4. **Admin (0:50–1:10):** savings figures, demand alert, heatmap, supply gaps, review queue.
5. **Handoffs (1:10–1:30):** buffer, running late, reroute, overstay.

Record a backup video before presenting, in case Wi-Fi or Gemini fails.
