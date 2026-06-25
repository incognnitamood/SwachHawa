import { StatusBadge } from "@/components/dashboard/StatusBadge";
import type { EnforcementCaseRow } from "@/lib/types";

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatEvidence(type: string) {
  return type.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function EnforcementTable({ cases }: { cases: EnforcementCaseRow[] }) {
  return (
    <div className="rounded-lg border border-sky-200/80 bg-white shadow-sm">
      <div className="border-b border-sky-100 px-4 py-3">
        <h2 className="text-sm font-semibold text-sky-900">
          Recent Enforcement Cases
        </h2>
        <p className="text-xs text-sky-600/70">
          Latest violations across the federated network
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-sky-100 bg-sky-50/50 text-[11px] font-semibold uppercase tracking-wider text-sky-700/80">
              <th className="px-4 py-2.5">Case #</th>
              <th className="px-4 py-2.5">City</th>
              <th className="px-4 py-2.5">Violation</th>
              <th className="px-4 py-2.5">Evidence</th>
              <th className="px-4 py-2.5">Opened</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-50">
            {cases.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-sky-600/70"
                >
                  No enforcement cases found.
                </td>
              </tr>
            ) : (
              cases.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-sky-50/40"
                >
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-medium text-sky-900">
                    {row.case_number}
                  </td>
                  <td className="px-4 py-2.5 text-sky-800">
                    {row.city_name}
                    <span className="ml-1 text-xs text-sky-500">
                      {row.city_state}
                    </span>
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-2.5 text-sky-700">
                    {row.violation_type}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-xs text-sky-600">
                    {formatEvidence(row.evidence_type)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-xs tabular-nums text-sky-600">
                    {formatDate(row.opened_date)}
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
