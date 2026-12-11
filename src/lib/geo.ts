export interface Destination {
  name: string;
  lat: number;
  lng: number;
}

export const DESTINATIONS: Destination[] = [
  { name: 'UB City', lat: 12.9724, lng: 77.5968 },
  { name: 'Lavelle Road', lat: 12.9712, lng: 77.5975 },
  { name: 'MG Road Metro', lat: 12.9756, lng: 77.6068 },
  { name: 'Brigade Road', lat: 12.9693, lng: 77.6068 },
  { name: 'Cubbon Park', lat: 12.9763, lng: 77.5929 },
  { name: 'Indiranagar 100 Feet Road', lat: 12.9719, lng: 77.6412 },
];

export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const x = (b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  const y = (b.lat - a.lat) * rad;
  return Math.round((Math.hypot(x, y) * 6371000) / 10) * 10;
}

export const walkMinutes = (meters: number) => Math.max(1, Math.round(meters / 80));

export const directionsUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
