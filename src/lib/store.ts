"use client";

import { useCallback, useSyncExternalStore } from 'react';

// Small localStorage-backed store so all dashboards stay in sync (demo stand-in for a database).
const EVENT = 'parknear-store';
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value = fallback;
  try {
    if (raw) value = JSON.parse(raw);
  } catch {
    // corrupt entry: use fallback
  }
  cache.set(key, { raw, value });
  return value;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

export function notifyStore() {
  window.dispatchEvent(new Event(EVENT));
}

/** `fallback` must be a stable reference (module constant). */
export function useStored<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback);
  const set = useCallback(
    (update: (prev: T) => T) => {
      try {
        localStorage.setItem(key, JSON.stringify(update(read(key, fallback))));
        notifyStore();
        return true;
      } catch {
        return false; // quota exceeded or storage blocked
      }
    },
    [key, fallback],
  );
  return [value, set] as const;
}
