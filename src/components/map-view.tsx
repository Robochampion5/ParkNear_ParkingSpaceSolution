"use client";

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import type { LayerGroup, Map as LeafletMap } from 'leaflet';
import type { Destination } from '@/lib/geo';
import type { NearbyFacility } from './discovery/discovery-card';

interface Props {
  destination: Destination;
  facilities: NearbyFacility[];
  radius: number;
  onSelect: (f: NearbyFacility) => void;
}

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function MapView({ destination, facilities, radius, onSelect }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<{ L: typeof import('leaflet'); map: LeafletMap; layer: LayerGroup } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Leaflet touches `window` on import, so load it on the client only.
    import('leaflet').then((mod) => {
      const L = mod.default ?? mod;
      if (cancelled || !el.current) return;
      const m = L.map(el.current, { scrollWheelZoom: false }).setView([destination.lat, destination.lng], 15);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(m);
      map.current = { L, map: m, layer: L.layerGroup().addTo(m) };
      setReady(true);
    });
    return () => {
      cancelled = true;
      map.current?.map.remove();
      map.current = null;
    };
    // The map is created once; later destination changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !map.current) return;
    map.current.map.setView([destination.lat, destination.lng], 15);
  }, [ready, destination]);

  useEffect(() => {
    if (!ready || !map.current) return;
    const { L, layer } = map.current;
    layer.clearLayers();
    L.circle([destination.lat, destination.lng], { radius, color: '#2563EB', weight: 1, fillOpacity: 0.05 }).addTo(layer);
    L.circleMarker([destination.lat, destination.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#2563EB', fillOpacity: 1 })
      .bindTooltip(escape(destination.name))
      .addTo(layer);
    facilities.forEach((f) => {
      const full = f.available === 0;
      const icon = L.divIcon({
        className: '',
        iconSize: [0, 0],
        html: `<div class="pn-pin ${full ? 'pn-pin-full' : ''}">₹${f.pricePerHour}<span>${full ? 'Full' : f.available}</span>${f.evSpots > 0 ? '<b>⚡</b>' : ''}</div>`,
      });
      L.marker([f.lat, f.lng], { icon, title: f.name, alt: f.name })
        .on('click', () => onSelect(f))
        .addTo(layer);
    });
  }, [ready, destination, facilities, radius, onSelect]);

  return (
    <div className="relative isolate z-0 h-[320px] md:h-[440px] rounded-xl overflow-hidden border border-border/50 bg-muted/50">
      <div ref={el} className="h-full w-full" />
      {!ready && <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground animate-pulse">Loading map…</div>}
    </div>
  );
}
