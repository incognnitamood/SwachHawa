"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { aggregateDailyPm25 } from "@/lib/dashboard-utils";
import type { AqiReading, City } from "@/lib/types";
import { CHART_COLOR, CHART_GRID } from "@/lib/theme";

function formatDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
}

export function Pm25TrendChart({
  cities,
  readings,
  defaultCityName = "Delhi",
}: {
  cities: City[];
  readings: AqiReading[];
  defaultCityName?: string;
}) {
  const defaultCity =
    cities.find((c) => c.name === defaultCityName) ?? cities[0];
  const [cityId, setCityId] = useState(defaultCity?.id ?? "");

  const chartData = useMemo(
    () => aggregateDailyPm25(readings, cityId),
    [readings, cityId],
  );

  const selectedCity = cities.find((c) => c.id === cityId);

  return (
    <div className="flex h-full flex-col rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-sky-900">
            PM2.5 Trend — Last 30 Days
          </h2>
          <p className="text-xs text-sky-600/70">Daily average concentration</p>
        </div>
        <select
          value={cityId}
          onChange={(e) => setCityId(e.target.value)}
          className="rounded-md border border-sky-200 bg-sky-50/50 px-2.5 py-1.5 text-sm text-sky-900 outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
          aria-label="Select city"
        >
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}, {city.state}
            </option>
          ))}
        </select>
      </div>

      <div className="min-h-[260px] flex-1">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-sky-600/70">
            No readings for {selectedCity?.name ?? "selected city"}.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} />
              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                tick={{ fontSize: 11, fill: "#1c6178" }}
                tickLine={false}
                axisLine={{ stroke: "#b3e0ef" }}
                minTickGap={24}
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
                labelFormatter={(label) => formatDate(String(label))}
                formatter={(value) => [`${value} µg/m³`, "PM2.5"]}
              />
              <Line
                type="monotone"
                dataKey="pm25"
                stroke={CHART_COLOR}
                strokeWidth={2}
                dot={{ r: 2, fill: CHART_COLOR }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
