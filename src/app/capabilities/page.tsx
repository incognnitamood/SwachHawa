import { CapabilityMapView } from "@/components/capability-map/CapabilityMapView";
import { fetchCapabilityMapData } from "@/lib/capability-map-data";
import { isSupabaseConfigured } from "@/lib/supabase";

export const metadata = { title: "Capability Map" };

export const dynamic = "force-dynamic";

export default async function CapabilitiesPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-6">
        <h1 className="text-xl font-semibold text-sky-900">Capability Map</h1>
        <p className="mt-2 text-sm text-sky-700">
          Configure Supabase in{" "}
          <code className="rounded bg-white px-1 py-0.5 text-xs">.env.local</code>{" "}
          and apply migrations to load business capabilities.
        </p>
      </div>
    );
  }

  let data;
  try {
    data = await fetchCapabilityMapData();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-6">
        <h1 className="text-xl font-semibold text-sky-900">Capability Map</h1>
        <p className="mt-2 text-sm text-rose-800">
          Failed to load capabilities: {message}
        </p>
      </div>
    );
  }

  if (!data || data.capabilities.length === 0) {
    return (
      <div className="rounded-lg border border-sky-200 bg-white p-6">
        <h1 className="text-xl font-semibold text-sky-900">Capability Map</h1>
        <p className="mt-2 text-sm text-sky-700">
          No business capabilities found. Ensure seed data is applied and run
          migration{" "}
          <code className="rounded bg-sky-50 px-1 text-xs">
            20250620000003_capability_process_supports.sql
          </code>{" "}
          for process links.
        </p>
      </div>
    );
  }

  return <CapabilityMapView data={data} />;
}
