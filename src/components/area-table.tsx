// Aggregated area-level data only: no individual renter or host details (data minimization).
const AREAS = [
  { area: 'UB City / MG Road', demand: 910, supply: 520, growth: 40 },
  { area: 'Brigade Road', demand: 640, supply: 310, growth: 28 },
  { area: 'Indiranagar', demand: 580, supply: 120, growth: 35 },
  { area: 'Koramangala', demand: 470, supply: 390, growth: 12 },
  { area: 'Whitefield', demand: 300, supply: 410, growth: 8 },
];

export default function AreaTable() {
  return (
    <div className="bg-card rounded-xl p-5 border border-border/50 overflow-x-auto">
      <h3 className="font-semibold mb-3">Demand vs supply by neighbourhood</h3>
      <table className="w-full text-sm">
        <thead className="text-xs text-muted-foreground text-left">
          <tr><th className="py-2">Area</th><th>Demand</th><th>Spots</th><th>6-month growth</th><th>Action</th></tr>
        </thead>
        <tbody>
          {AREAS.map((a) => {
            const short = a.demand / a.supply > 1.5;
            return (
              <tr key={a.area} className="border-t border-border">
                <td className="py-2 font-medium">{a.area}</td>
                <td>{a.demand}</td>
                <td>{a.supply}</td>
                <td>+{a.growth}%</td>
                <td>{short ? <span className="px-2 py-0.5 rounded-full bg-warm-amber/20 text-warm-amber text-xs font-semibold">Recruit hosts</span> : <span className="text-xs text-muted-foreground">Balanced</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-[11px] text-muted-foreground">Sample data. Flagged when demand exceeds 1.5× supply.</p>
    </div>
  );
}
