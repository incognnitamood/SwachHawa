"use client";

import { EnforcementTable } from "@/components/dashboard/EnforcementTable";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { NcapBarChart } from "@/components/dashboard/NcapBarChart";
import { Pm25TrendChart } from "@/components/dashboard/Pm25TrendChart";
import type { DashboardData } from "@/lib/types";

export function DashboardView({ data }: { data: DashboardData }) {
  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-mist-600">
          Policymaker Dashboard
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-sky-900">
          National Air Quality Operations
        </h1>
        <p className="text-sm text-sky-600/80">
          Live federated view across {data.cities.length} cities — NCAP
          progress, sensor trends, and enforcement pipeline.
        </p>
      </header>

      <MetricCards metrics={data.metrics} />

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Pm25TrendChart cities={data.cities} readings={data.readings} />
        </div>
        <div className="lg:col-span-2">
          <NcapBarChart data={data.ncapComparison} />
        </div>
      </div>

      <EnforcementTable cases={data.enforcementCases} />
    </div>
  );
}
