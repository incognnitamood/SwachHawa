import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <header className="space-y-4">
        <p className="text-sm font-medium uppercase tracking-widest text-sky-600">
          A federated national air quality platform
        </p>
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-sky-900 sm:text-5xl">
          Clean air intelligence for every city
        </h1>

        <p className="max-w-2xl text-lg leading-relaxed text-sky-700/90">
          Every year in India an estimated 1.2 million premature deaths are
          attributable to outdoor air pollution, with an economic burden of
          roughly ₹7 trillion. Swachh Hawa helps federate sensors, forecasts,
          and enforcement workflows to reduce exposure and enable data-driven
          action.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard" className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white">Dashboard</Link>
          <Link href="/capability-map" className="rounded-md border border-sky-200 px-4 py-2 text-sm font-medium text-sky-900">Capability Map</Link>
          <Link href="/architecture-trace" className="rounded-md border border-sky-200 px-4 py-2 text-sm font-medium text-sky-900">Architecture Trace</Link>
        </div>
      </header>

      <section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
            <div className="text-2xl font-bold text-sky-900">10,000+</div>
            <div className="mt-1 text-sm text-sky-600">Sensors deployed</div>
          </div>

          <div className="rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
            <div className="text-2xl font-bold text-sky-900">28</div>
            <div className="mt-1 text-sm text-sky-600">SPCBs unified</div>
          </div>

          <div className="rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
            <div className="text-2xl font-bold text-sky-900">102</div>
            <div className="mt-1 text-sm text-sky-600">Non-attainment cities</div>
          </div>

          <div className="rounded-lg border border-sky-200/80 bg-white p-4 shadow-sm">
            <div className="text-2xl font-bold text-sky-900">100M</div>
            <div className="mt-1 text-sm text-sky-600">Citizen reach target</div>
          </div>
        </div>
      </section>
    </div>
  );
}
