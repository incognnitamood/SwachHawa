import type {
  AqiReading,
  City,
  DailyPm25Point,
  DashboardMetrics,
  NcapComparisonRow,
  NcapTarget,
} from "@/lib/types";

export function computeMetrics(
  cities: City[],
  readings: AqiReading[],
  ncapTargets: NcapTarget[],
  openCases: number,
): DashboardMetrics {
  const latestByCity = new Map<string, AqiReading>();

  for (const reading of readings) {
    const existing = latestByCity.get(reading.city_id);
    if (
      !existing ||
      new Date(reading.recorded_at) > new Date(existing.recorded_at)
    ) {
      latestByCity.set(reading.city_id, reading);
    }
  }

  const latestValues = [...latestByCity.values()].map((r) => r.pm25);
  const nationalAvgPm25 =
    latestValues.length > 0
      ? latestValues.reduce((sum, v) => sum + v, 0) / latestValues.length
      : 0;

  const citiesOnTrack = ncapTargets.filter(
    (t) => t.current_pm25 <= t.target_pm25,
  ).length;

  const populationByCity = new Map(cities.map((c) => [c.id, c.population]));

  const livesPotentiallySaved = Math.round(
    ncapTargets.reduce((acc, target) => {
      const population = populationByCity.get(target.city_id) ?? 0;
      const reduction = Math.max(0, target.baseline_pm25 - target.current_pm25);
      return acc + reduction * (population / 1_000_000) * 2.4;
    }, 0),
  );

  return {
    nationalAvgPm25,
    citiesOnTrack,
    ncapCityCount: ncapTargets.length,
    openCases,
    livesPotentiallySaved,
  };
}

export function buildNcapComparison(
  cities: City[],
  ncapTargets: NcapTarget[],
): NcapComparisonRow[] {
  const cityById = new Map(cities.map((c) => [c.id, c]));

  return ncapTargets
    .map((target) => {
      const city = cityById.get(target.city_id);
      return {
        cityId: target.city_id,
        cityName: city?.name ?? "Unknown",
        currentPm25: target.current_pm25,
        targetPm25: target.target_pm25,
        onTrack: target.current_pm25 <= target.target_pm25,
      };
    })
    .sort((a, b) => b.currentPm25 - a.currentPm25);
}

export function aggregateDailyPm25(
  readings: AqiReading[],
  cityId: string,
): DailyPm25Point[] {
  const byDate = new Map<string, number[]>();

  for (const reading of readings) {
    if (reading.city_id !== cityId) continue;
    const date = reading.recorded_at.slice(0, 10);
    const bucket = byDate.get(date) ?? [];
    bucket.push(reading.pm25);
    byDate.set(date, bucket);
  }

  return [...byDate.entries()]
    .map(([date, values]) => ({
      date,
      pm25:
        Math.round((values.reduce((s, v) => s + v, 0) / values.length) * 10) /
        10,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
