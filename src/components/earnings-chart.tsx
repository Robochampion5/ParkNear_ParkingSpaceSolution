"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Seeded demo series (fixed, so renders are stable).
const VOLUMES = [88, 95, 91, 104, 132, 118, 84, 97, 102, 99, 115, 146, 127, 93];

const earningsData = VOLUMES.map((bookings, i) => ({ date: `Day ${i + 1}`, bookings }));

export function EarningsChart() {
  return (
    <div className="bg-card/50 rounded-xl p-5 border border-border/50">
      <h3 className="font-semibold mb-4">Booking Volume (Last 14 Days)</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={earningsData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickMargin={10} />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="bookings"
              stroke="#10B981"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}