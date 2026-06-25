import TraceTabs from "@/components/architecture-trace/TraceTabs";
import { fetchArchitectureTraceData } from "@/lib/architecture-trace-data";
import { isSupabaseConfigured } from "@/lib/supabase";

export const metadata = { title: "Architecture Trace" };

export const dynamic = "force-dynamic";

export default async function TracePage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-6">
        <h1 className="text-xl font-semibold text-sky-900">
          Architecture Trace
        </h1>
        <p className="mt-2 text-sm text-sky-700">
          Configure Supabase in{" "}
          <code className="rounded bg-white px-1 py-0.5 text-xs">.env.local</code>{" "}
          to load the EA graph.
        </p>
      </div>
    );
  }

  let data;
  try {
    data = await fetchArchitectureTraceData();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-6">
        <h1 className="text-xl font-semibold text-sky-900">
          Architecture Trace
        </h1>
        <p className="mt-2 text-sm text-rose-800">
          Failed to load architecture data: {message}
        </p>
      </div>
    );
  }

  if (!data || data.elements.length === 0) {
    return (
      <div className="rounded-lg border border-sky-200 bg-white p-6">
        <h1 className="text-xl font-semibold text-sky-900">
          Architecture Trace
        </h1>
        <p className="mt-2 text-sm text-sky-700">
          No EA elements found. Apply seed migrations first.
        </p>
      </div>
    );
  }

  return <TraceTabs data={data} />;
}
