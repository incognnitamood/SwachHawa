import type { CapabilityCardData } from "@/lib/capability-map-data";

const relLabel = {
  supports: "Supports",
  realizes: "Realizes",
} as const;

export function CapabilityCard({ capability }: { capability: CapabilityCardData }) {
  return (
    <article className="flex flex-col rounded-lg border border-sky-200/70 bg-white p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-3 flex items-start gap-3">
        <span
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-mist-100 to-sky-100 text-mist-700"
          aria-hidden
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-4 w-4"
            stroke="currentColor"
            strokeWidth="1.75"
          >
            <rect x="4" y="4" width="7" height="7" rx="1.5" />
            <rect x="13" y="4" width="7" height="7" rx="1.5" />
            <rect x="4" y="13" width="7" height="7" rx="1.5" />
            <rect x="13" y="13" width="7" height="7" rx="1.5" opacity="0.5" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold leading-snug text-sky-900">
            {capability.name}
          </h2>
          {capability.description && (
            <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-sky-600/85">
              {capability.description}
            </p>
          )}
        </div>
      </div>

      <div className="mt-auto border-t border-sky-100 pt-3">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-sky-500">
          Connected Processes
        </p>
        {capability.linkedProcesses.length === 0 ? (
          <p className="text-xs italic text-sky-500/70">No linked processes</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5">
            {capability.linkedProcesses.map((process) => (
              <li key={process.id}>
                <span
                  className="inline-flex items-center gap-1 rounded-md border border-sky-100 bg-sky-50/80 px-2 py-1 text-[11px] font-medium text-sky-800"
                  title={`${relLabel[process.relationshipType]} this capability`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      process.relationshipType === "supports"
                        ? "bg-mist-500"
                        : "bg-sky-500"
                    }`}
                    aria-hidden
                  />
                  {process.name}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
