import { DashboardView } from "@/components/dashboard/DashboardView";
import { fetchDashboardData } from "@/lib/dashboard-data";
import { isSupabaseConfigured } from "@/lib/supabase";

export const metadata = { title: "Dashboard" };

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-6">
        <h1 className="text-xl font-semibold text-sky-900">
          Policymaker Dashboard
        </h1>
        <p className="mt-2 text-sm text-sky-700">
          Supabase is not configured. Copy{" "}
          <code className="rounded bg-white px-1 py-0.5 text-xs">.env.example</code>{" "}
          to{" "}
          <code className="rounded bg-white px-1 py-0.5 text-xs">.env.local</code>{" "}
          and set{" "}
          <code className="rounded bg-white px-1 py-0.5 text-xs">
            NEXT_PUBLIC_SUPABASE_URL
          </code>{" "}
          and{" "}
          <code className="rounded bg-white px-1 py-0.5 text-xs">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>
          , then apply the migrations in{" "}
          <code className="rounded bg-white px-1 py-0.5 text-xs">
            supabase/apply_all.sql
          </code>
          .
        </p>
      </div>
    );
  }

  let data;
  try {
    data = await fetchDashboardData();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50/60 p-6">
        <h1 className="text-xl font-semibold text-sky-900">
          Policymaker Dashboard
        </h1>
        <p className="mt-2 text-sm text-rose-800">
          Failed to load dashboard data: {message}
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-lg border border-sky-200 bg-white p-6 text-sm text-sky-700">
        No data returned from Supabase.
      </div>
    );
  }

  return <DashboardView data={data} />;
}
