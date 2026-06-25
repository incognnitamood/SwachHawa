import type { DashboardMetrics } from "@/lib/types";

type MetricCardProps = {
  label: string;
  value: string;
  subtext: string;
  accent?: "sky" | "mist" | "amber" | "rose";
};

const accentStyles = {
  sky: "border-sky-200 bg-gradient-to-br from-white to-sky-50",
  mist: "border-mist-200 bg-gradient-to-br from-white to-mist-50",
  amber: "border-amber-200 bg-gradient-to-br from-white to-amber-50/60",
  rose: "border-rose-200 bg-gradient-to-br from-white to-rose-50/60",
};

function MetricCard({ label, value, subtext, accent = "sky" }: MetricCardProps) {
  return (
    <div
      className={`rounded-lg border px-4 py-3 shadow-sm ${accentStyles[accent]}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-600/80">
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-sky-900">
        {value}
      </p>
      <p className="mt-0.5 text-xs text-sky-600/70">{subtext}</p>
    </div>
  );
}

export function MetricCards({ metrics }: { metrics: DashboardMetrics }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <MetricCard
        label="National Avg PM2.5"
        value={`${metrics.nationalAvgPm25.toFixed(1)} µg/m³`}
        subtext="Latest reading per city, national mean"
        accent="sky"
      />
      <MetricCard
        label="Cities On Track"
        value={`${metrics.citiesOnTrack} / ${metrics.ncapCityCount}`}
        subtext="Non-attainment cities at or below NCAP target"
        accent="mist"
      />
      <MetricCard
        label="Open Enforcement Cases"
        value={String(metrics.openCases)}
        subtext="Active violations under investigation"
        accent="amber"
      />
      <MetricCard
        label="Lives Potentially Saved"
        value={metrics.livesPotentiallySaved.toLocaleString()}
        subtext="Illustrative estimate from NCAP PM2.5 progress"
        accent="rose"
      />
    </div>
  );
}
