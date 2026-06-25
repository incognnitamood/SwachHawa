"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import type { City } from "@/lib/types";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import LoadingSkeleton from "@/components/common/LoadingSkeleton";

type EnforcementCase = {
  id: string;
  case_number: string;
  city_id: string;
  violation_type: string;
  status: string;
  evidence_type: string;
  opened_date: string;
};

export default function EnforcementPortal() {
  const [cities, setCities] = useState<City[]>([]);
  const [cases, setCases] = useState<EnforcementCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [selectedCase, setSelectedCase] = useState<EnforcementCase | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = getSupabase();
      if (!supabase) {
        setLoading(false);
        return;
      }

      const [citiesRes, casesRes] = await Promise.all([
        supabase.from("cities").select("*").order("name"),
        supabase.from("enforcement_cases").select("*").order("opened_date", { ascending: false }).limit(200),
      ]);

      if (!citiesRes.error) {
        setCities((citiesRes.data ?? []).map((r: any) => ({ id: r.id, name: r.name, state: r.state, population: r.population, non_attainment: r.non_attainment })));
      }

      if (!casesRes.error) {
        setCases((casesRes.data ?? []) as EnforcementCase[]);
      }

      setLoading(false);
    }

    load();
  }, []);

  const cityMap = useMemo(() => {
    const m: Record<string, City> = {};
    cities.forEach((c) => (m[c.id] = c));
    return m;
  }, [cities]);

  const statuses = useMemo(() => {
    const s = new Set<string>();
    cases.forEach((c) => s.add(c.status));
    return Array.from(s);
  }, [cases]);

  const filtered = useMemo(() => {
    return cases.filter((c) => (statusFilter === "all" ? true : c.status === statusFilter)).filter((c) => (cityFilter === "all" ? true : c.city_id === cityFilter));
  }, [cases, statusFilter, cityFilter]);

  function openCaseDetail(c: EnforcementCase) {
    setSelectedCase(c);
  }

  function closeDetail() {
    setSelectedCase(null);
  }

  return (
    <div className="mx-auto max-w-5xl p-4">
      <h1 className="mb-1 text-2xl font-semibold text-sky-900">Enforcement Portal</h1>
      <p className="mb-4 text-sm text-sky-600/80">Browse enforcement cases with simple filters and a case detail timeline.</p>

      <div className="mb-4 flex items-center gap-3">
        <label className="text-sm text-sky-700">Status:</label>
        <select className="rounded-md border border-sky-200 bg-white px-3 py-1 text-sm text-sky-900" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <label className="text-sm text-sky-700">City:</label>
        <select className="rounded-md border border-sky-200 bg-white px-3 py-1 text-sm text-sky-900" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
          <option value="all">All</option>
          {cities.map((c) => (
            <option key={c.id} value={c.id}>{c.name}, {c.state}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-sky-200/80 bg-white p-0 shadow-sm">
          <table className="w-full table-auto text-sm">
            <thead className="bg-sky-50 text-left text-xs text-sky-700">
              <tr>
                <th className="px-3 py-2">Case</th>
                <th className="px-3 py-2">City</th>
                <th className="px-3 py-2">Violation</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Opened</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-3 py-6"><LoadingSkeleton rows={4} /></td>
                </tr>
              ) : (
                <> 
                  {filtered.map((row) => (
                    <tr key={row.id} className="cursor-pointer border-t hover:bg-sky-50" onClick={() => openCaseDetail(row)}>
                      <td className="px-3 py-2 align-top font-medium text-sky-900">{row.case_number}</td>
                      <td className="px-3 py-2 align-top">{cityMap[row.city_id]?.name ?? "—"}</td>
                      <td className="px-3 py-2 align-top">{row.violation_type}</td>
                      <td className="px-3 py-2 align-top"><StatusBadge status={row.status} /></td>
                      <td className="px-3 py-2 align-top">{new Date(row.opened_date).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-3 py-6 text-center text-sm text-sky-600/80">No cases match the selected filters.</td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
          {loading ? (
            <LoadingSkeleton rows={6} />
          ) : selectedCase ? (
            <article>
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-sky-900">{selectedCase.case_number}</h2>
                  <div className="text-sm text-sky-600">{cityMap[selectedCase.city_id]?.name ?? "—"}, {cityMap[selectedCase.city_id]?.state ?? ""}</div>
                </div>
                <div><StatusBadge status={selectedCase.status} /></div>
              </div>

              <dl className="grid grid-cols-1 gap-2 text-sm text-sky-800">
                <div><strong>Violation:</strong> {selectedCase.violation_type}</div>
                <div><strong>Evidence:</strong> {selectedCase.evidence_type}</div>
                <div><strong>Opened:</strong> {new Date(selectedCase.opened_date).toLocaleString("en-IN")}</div>
                <div><strong>Status:</strong> {selectedCase.status}</div>
              </dl>

              <div className="mt-4">
                <h3 className="mb-2 text-sm font-semibold text-sky-900">Digital Chain of Custody</h3>
                <ol className="space-y-3 text-sm">
                  <li className="flex items-start gap-3">
                    <div className="h-8 w-8 flex-none rounded-full bg-sky-100 text-sky-800 flex items-center justify-center">1</div>
                    <div>
                      <div className="font-medium">Sensor Anomaly Detected</div>
                      <div className="text-xs text-sky-600/80">Automatic sensor cluster anomaly flagged and ingested.</div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="h-8 w-8 flex-none rounded-full bg-sky-100 text-sky-800 flex items-center justify-center">2</div>
                    <div>
                      <div className="font-medium">Satellite Corroboration</div>
                      <div className="text-xs text-sky-600/80">Satellite imagery review confirms plume or hotspot in area.</div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="h-8 w-8 flex-none rounded-full bg-sky-100 text-sky-800 flex items-center justify-center">3</div>
                    <div>
                      <div className="font-medium">Case Filed</div>
                      <div className="text-xs text-sky-600/80">Evidence packaged and enforcement case created in the system.</div>
                    </div>
                  </li>
                </ol>
              </div>

              <div className="mt-4">
                <button className="rounded-md bg-sky-600 px-3 py-1.5 text-sm text-white" onClick={closeDetail}>Close</button>
              </div>
            </article>
          ) : (
            <div className="text-sm text-sky-600/80">Select a case to view details and the digital chain of custody timeline.</div>
          )}
        </div>
      </div>
    </div>
  );
}
