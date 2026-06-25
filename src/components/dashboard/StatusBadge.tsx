const statusStyles: Record<
  string,
  { label: string; className: string }
> = {
  open: {
    label: "Open",
    className: "bg-amber-100 text-amber-800 ring-amber-200/80",
  },
  "under review": {
    label: "Under Review",
    className: "bg-sky-100 text-sky-800 ring-sky-200/80",
  },
  resolved: {
    label: "Resolved",
    className: "bg-emerald-100 text-emerald-800 ring-emerald-200/80",
  },
  dismissed: {
    label: "Dismissed",
    className: "bg-slate-100 text-slate-600 ring-slate-200/80",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  const style = statusStyles[key] ?? {
    label: status,
    className: "bg-slate-100 text-slate-600 ring-slate-200/80",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset ${style.className}`}
    >
      {style.label}
    </span>
  );
}
