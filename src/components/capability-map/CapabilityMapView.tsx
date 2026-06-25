import { CapabilityCard } from "@/components/capability-map/CapabilityCard";
import type { CapabilityMapData } from "@/lib/capability-map-data";

export function CapabilityMapView({ data }: { data: CapabilityMapData }) {
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-mist-600">
          Business Architecture
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-sky-900">
          Capability Map
        </h1>
        <p className="max-w-2xl text-sm text-sky-600/80">
          NCAP-aligned business capabilities and the operational processes that
          support or realize them across the federated platform.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-4 text-[11px] text-sky-600/80">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-mist-500" />
          Supports
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          Realizes
        </span>
        <span className="text-sky-500">·</span>
        <span>{data.capabilities.length} capabilities</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.capabilities.map((capability) => (
          <CapabilityCard key={capability.id} capability={capability} />
        ))}
      </div>
    </div>
  );
}
