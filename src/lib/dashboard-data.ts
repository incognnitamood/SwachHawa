import {
  buildNcapComparison,
  computeMetrics,
} from "@/lib/dashboard-utils";
import { getSupabase } from "@/lib/supabase";
import type {
  AqiReading,
  City,
  DashboardData,
  EnforcementCaseRow,
  NcapTarget,
} from "@/lib/types";

function toNumber(value: unknown): number {
  return typeof value === "number" ? value : Number(value);
}

export async function fetchDashboardData(): Promise<DashboardData | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [citiesRes, readingsRes, ncapRes, casesRes, openCountRes] =
    await Promise.all([
    supabase.from("cities").select("*").order("name"),
    supabase
      .from("aqi_readings")
      .select("*")
      .gte("recorded_at", thirtyDaysAgo.toISOString())
      .order("recorded_at"),
    supabase.from("ncap_targets").select("*"),
    supabase
      .from("enforcement_cases")
      .select("*, cities(name, state)")
      .order("opened_date", { ascending: false })
      .limit(12),
    supabase
      .from("enforcement_cases")
      .select("*", { count: "exact", head: true })
      .eq("status", "open"),
  ]);

  if (citiesRes.error) throw citiesRes.error;
  if (readingsRes.error) throw readingsRes.error;
  if (ncapRes.error) throw ncapRes.error;
  if (casesRes.error) throw casesRes.error;
  if (openCountRes.error) throw openCountRes.error;

  const cities: City[] = (citiesRes.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    state: row.state,
    population: row.population,
    non_attainment: row.non_attainment,
  }));

  const readings: AqiReading[] = (readingsRes.data ?? []).map((row) => ({
    id: row.id,
    city_id: row.city_id,
    recorded_at: row.recorded_at,
    pm25: toNumber(row.pm25),
    pm10: toNumber(row.pm10),
    aqi_value: row.aqi_value,
    source: row.source,
  }));

  const ncapTargets: NcapTarget[] = (ncapRes.data ?? []).map((row) => ({
    id: row.id,
    city_id: row.city_id,
    baseline_pm25: toNumber(row.baseline_pm25),
    target_pm25: toNumber(row.target_pm25),
    target_year: row.target_year,
    current_pm25: toNumber(row.current_pm25),
  }));

  const enforcementCases: EnforcementCaseRow[] = (casesRes.data ?? []).map(
    (row) => {
      const city = row.cities as { name: string; state: string } | null;
      return {
        id: row.id,
        case_number: row.case_number,
        city_id: row.city_id,
        violation_type: row.violation_type,
        status: row.status,
        evidence_type: row.evidence_type,
        opened_date: row.opened_date,
        city_name: city?.name ?? "—",
        city_state: city?.state ?? "—",
      };
    },
  );

  const openCases = openCountRes.count ?? 0;

  const metrics = computeMetrics(cities, readings, ncapTargets, openCases);
  const ncapComparison = buildNcapComparison(cities, ncapTargets);

  return {
    cities,
    readings,
    ncapTargets,
    enforcementCases,
    metrics,
    ncapComparison,
  };
}
