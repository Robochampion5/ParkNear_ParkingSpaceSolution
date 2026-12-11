import demand from '@/data/demand.json';
import { dayName } from './listings';

/** Peak demand window for the given day, from the seeded 7×6 grid. */
export function todaysPeak(now = new Date()) {
  const row = demand.demandGrid.find((r) => r.label === dayName(now)) ?? demand.demandGrid[0];
  const i = row.values.indexOf(Math.max(...row.values));
  return {
    intensity: row.values[i],
    timeRange: `${demand.timeLabels[i]} – ${demand.timeLabels[i + 1] ?? 'midnight'}`,
    day: row.label,
  };
}
