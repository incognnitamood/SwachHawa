"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { NcapComparisonRow } from "@/lib/types";

export function NcapBarChart({ data }: { data: NcapComparisonRow[] }) {
  const chartData = data.map((row) => ({
    city: row.cityName,
    current: row.currentPm25,
    target: row.targetPm25,
    onTrack: row.onTrack,
  }));

  return (
    <div className="flex h-full flex-col rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-sky-900">
          NCAP Target Progress
        </h2>
        <p className="text-xs text-sky-600/70">
          Current PM2.5 vs NCAP target — non-attainment cities
        </p>
      </div>

      <div className="min-h-[260px] flex-1">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-sky-600/70">
            No NCAP target data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#d9f0f7" vertical={false} />
              <XAxis
                dataKey="city"
                tick={{ fontSize: 11, fill: "#1c6178" }}
                tickLine={false}
                axisLine={{ stroke: "#b3e0ef" }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#1c6178" }}
                tickLine={false}
                axisLine={{ stroke: "#b3e0ef" }}
                width={42}
                label={{
                  value: "µg/m³",
                  angle: -90,
                  position: "insideLeft",
                  style: { fontSize: 10, fill: "#1c6178" },
                }}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 8,
                  border: "1px solid #b3e0ef",
                }}
                formatter={(value, name) => [
                  `${Number(value).toFixed(1)} µg/m³`,
                  name === "current" ? "Current PM2.5" : "NCAP Target",
                ]}
              />
              <Legend
                wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                formatter={(value) =>
                  value === "current" ? "Current PM2.5" : "NCAP Target"
                }
              />
              <ReferenceLine y={0} stroke="#b3e0ef" />
              <Bar dataKey="target" fill="#94a3b8" radius={[3, 3, 0, 0]} barSize={22} />
              <Bar dataKey="current" radius={[3, 3, 0, 0]} barSize={22}>
                {chartData.map((entry) => (
                  <Cell
                    key={entry.city}
                    fill={entry.onTrack ? "#4fa892" : "#e07a5f"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
