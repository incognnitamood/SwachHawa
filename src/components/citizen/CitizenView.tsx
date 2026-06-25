"use client";

import { useEffect, useMemo, useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getSupabase } from "@/lib/supabase";
import type { AqiReading, City } from "@/lib/types";
import LoadingSkeleton from "@/components/common/LoadingSkeleton";
import { CHART_COLOR, CHART_GRID } from "@/lib/theme";

function aqiCategory(aqi: number | null | undefined) {
  if (aqi == null) return { label: "Unknown", className: "bg-slate-100 text-slate-700 ring-slate-200/80" };
  if (aqi <= 50) return { label: "Good", className: "bg-emerald-100 text-emerald-800 ring-emerald-200/80" };
  if (aqi <= 100) return { label: "Satisfactory", className: "bg-lime-100 text-lime-800 ring-lime-200/80" };
  if (aqi <= 200) return { label: "Moderate", className: "bg-amber-100 text-amber-800 ring-amber-200/80" };
  if (aqi <= 300) return { label: "Poor", className: "bg-orange-100 text-orange-800 ring-orange-200/80" };
  if (aqi <= 400) return { label: "Very Poor", className: "bg-rose-100 text-rose-800 ring-rose-200/80" };
  return { label: "Severe", className: "bg-purple-100 text-purple-800 ring-purple-200/80" };
}

function healthAdvisory(categoryLabel: string) {
  switch (categoryLabel) {
    case "Good":
      return "Air quality is good. Enjoy outdoor activities.";
    case "Satisfactory":
      return "Air quality is acceptable. Unusually sensitive individuals may consider limiting prolonged exertion.";
    case "Moderate":
      return "Sensitive groups should reduce prolonged or heavy outdoor exertion.";
    case "Poor":
      return "People with respiratory or heart disease, older adults and children should avoid prolonged outdoor exertion; others should reduce heavy outdoor exertion.";
    case "Very Poor":
      return "Everyone should avoid outdoor exertion; sensitive groups should remain indoors and use filtered air if possible.";
    case "Severe":
      return "Health alert: everyone may experience more serious health effects. Stay indoors, avoid outdoor activity, and follow local guidance.";
    default:
      return "No advisory available.";
  }
}

export default function CitizenView() {
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [latestReading, setLatestReading] = useState<AqiReading | null>(null);
  const [forecasts, setForecasts] = useState<Array<{ forecast_date: string; predicted_pm25: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [cityLoading, setCityLoading] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const supabase = getSupabase();
      if (!supabase) {
        // Supabase not configured — show nothing useful
        setCities([]);
        setLoading(false);
        return;
      }

      const citiesRes = await supabase.from("cities").select("*").order("name");
      if (citiesRes.error) {
        console.error(citiesRes.error);
        setLoading(false);
        return;
      }

      const c: City[] = (citiesRes.data ?? []).map((r: any) => ({
        id: r.id,
        name: r.name,
        state: r.state,
        population: r.population,
        non_attainment: r.non_attainment,
      }));

      setCities(c);
      const first = c[0];
      if (first) setSelectedCityId(first.id);
      setLoading(false);
    }

    load();
  }, []);

  useEffect(() => {
    if (!selectedCityId) return;

    let cancelled = false;
    async function loadCityData() {
      setCityLoading(true);
      const supabase = getSupabase();
      if (!supabase) return;

      const latestRes = await supabase
        .from("aqi_readings")
        .select("*")
        .eq("city_id", selectedCityId)
        .order("recorded_at", { ascending: false })
        .limit(1);

      if (!cancelled && !latestRes.error && latestRes.data && latestRes.data.length > 0) {
        setLatestReading(latestRes.data[0]);
      } else if (!cancelled) {
        setLatestReading(null);
      }

      const forecastsRes = await supabase
        .from("forecasts")
        .select("forecast_date, predicted_pm25")
        .eq("city_id", selectedCityId)
        .order("forecast_date");

      if (!cancelled && !forecastsRes.error && forecastsRes.data) {
        setForecasts(
          (forecastsRes.data ?? []).map((r: any) => ({
            forecast_date: r.forecast_date,
            predicted_pm25: Number(r.predicted_pm25),
          })),
        );
      } else if (!cancelled) {
        setForecasts([]);
      }
      if (!cancelled) setCityLoading(false);
    }

    loadCityData();
    return () => {
      cancelled = true;
    };
  }, [selectedCityId]);

  const aqiInfo = useMemo(() => aqiCategory(latestReading?.aqi_value), [latestReading]);

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="mb-1 text-2xl font-semibold text-sky-900">Citizen View</h1>
      <p className="mb-4 text-sm text-sky-600/80">Public AQI, 7-day PM2.5 forecast, and health advisory.</p>

      <div className="mb-4 flex items-center gap-3">
        {loading ? (
          <div className="flex w-full items-center gap-3">
            <LoadingSkeleton className="w-48" />
          </div>
        ) : (
          <>
            <label className="text-sm text-sky-700">City:</label>
            <select
              className="rounded-md border border-sky-200 bg-white px-3 py-1 text-sm text-sky-900"
              value={selectedCityId ?? ""}
              onChange={(e) => setSelectedCityId(e.target.value)}
            >
              {cities.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}, {city.state}
                </option>
              ))}
            </select>
          </>
        )}

        <div className="ml-auto flex items-center gap-3">
          {cityLoading ? (
            <LoadingSkeleton className="w-24" />
          ) : (
            <div>
              <div className={`inline-flex items-baseline gap-3 rounded-md px-3 py-2 ${aqiInfo.className}`}>
                <span className="text-sm font-semibold">{latestReading?.aqi_value ?? "—"}</span>
                <span className="text-xs">{aqiInfo.label}</span>
              </div>
              <div className="text-xs text-sky-600">Latest AQI</div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <section className="rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-sky-900">7-day PM2.5 Forecast</h2>
          <p className="text-xs text-sky-600/70">Daily predicted PM2.5 concentration (µg/m³)</p>
          <div className="mt-3 h-40 w-full">
            {cityLoading ? (
              <LoadingSkeleton rows={4} />
            ) : forecasts.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-sky-600/70">No forecast available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={forecasts} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
                  <XAxis
                    dataKey="forecast_date"
                    tickFormatter={(d) => new Date(String(d)).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    tick={{ fontSize: 11, fill: "#1c6178" }}
                    tickLine={false}
                    axisLine={{ stroke: CHART_GRID }}
                    minTickGap={8}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#1c6178" }}
                    tickLine={false}
                    axisLine={{ stroke: CHART_GRID }}
                    width={48}
                    label={{ value: "µg/m³", angle: -90, position: "insideLeft", style: { fontSize: 10, fill: "#1c6178" } }}
                  />
                  <Tooltip formatter={(v) => [`${v} µg/m³`, "PM2.5"]} labelFormatter={(l) => new Date(String(l)).toLocaleDateString("en-IN", { month: "short", day: "numeric" })} />
                  <Line type="monotone" dataKey="predicted_pm25" stroke={CHART_COLOR} strokeWidth={2} dot={{ r: 2, fill: CHART_COLOR }} activeDot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-sky-900">Health Advisory</h2>
          <p className="mt-2 text-sm text-sky-800">{healthAdvisory(aqiInfo.label)}</p>
          <p className="mt-2 text-xs text-sky-600/70">Based on India AQI categories.</p>
        </section>
      </div>
    </div>
  );
}
