"use client";

import DemandHeatmap from './demand-heatmap';
import { CityStats } from './city-stats';
import { FlaggedQueue } from './flagged-queue';
import { EarningsChart } from './earnings-chart';
import DemandAlert from './demand-alert';
import AreaTable from './area-table';

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold">Admin Dashboard</h2>
        <p className="text-xs text-muted-foreground">Aggregated, anonymized area-level data</p>
      </div>
      <CityStats />
      <DemandAlert idleSpaces={14}>
        <p className="inline-block px-2 py-0.5 rounded-full bg-warm-amber/30 text-xs font-semibold text-foreground">Flagged zone: UB City / MG Road</p>
      </DemandAlert>
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <DemandHeatmap />
        <AreaTable />
        <EarningsChart />
        <div className="bg-card/50 rounded-xl p-5 border border-border/50"><FlaggedQueue /></div>
      </div>
    </div>
  );
}
