"use client";

import { useState } from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { ArchitectureTraceView } from "@/components/architecture-trace/ArchitectureTraceView";
import type { ArchitectureTraceData } from "@/lib/architecture-trace-types";

const ARCHI_IMAGES = [
  { key: "motivation", label: "Motivation", file: "/architecture_trace/motivation.png" },
  { key: "strategy", label: "Strategy", file: "/architecture_trace/strategy.png" },
  { key: "core", label: "Core Layered View", file: "/architecture_trace/core-layered-view.png" },
  { key: "impl", label: "Implementation & Migration", file: "/architecture_trace/implementation-migration.png" },
];

export default function TraceTabs({ data }: { data: ArchitectureTraceData }) {
  const [mode, setMode] = useState<"archimate" | "live">("archimate");
  const [subIndex, setSubIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState<string | null>(null);

  const openFullscreen = (src: string) => setFullscreen(src);
  const closeFullscreen = () => setFullscreen(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => setMode("archimate")} className={`rounded-md px-3 py-1.5 text-sm ${mode === "archimate" ? "bg-sky-600 text-white" : "border border-sky-200 text-sky-900"}`}>
          ArchiMate Views
        </button>
        <button onClick={() => setMode("live")} className={`rounded-md px-3 py-1.5 text-sm ${mode === "live" ? "bg-sky-600 text-white" : "border border-sky-200 text-sky-900"}`}>
          Live Data Trace
        </button>
      </div>

      {mode === "archimate" ? (
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            {ARCHI_IMAGES.map((img, idx) => (
              <button key={img.key} onClick={() => setSubIndex(idx)} className={`text-sm rounded-md px-3 py-1 ${subIndex === idx ? "bg-sky-600 text-white" : "border border-sky-200 text-sky-900"}`}>
                {img.label}
              </button>
            ))}
          </div>

          <div className="rounded-lg border border-sky-200/80 bg-white p-2 shadow-sm">
            <div className="h-[640px] w-full">
              <TransformWrapper initialScale={1} minScale={0.25} maxScale={4} wheel={{ step: 0.1 }} doubleClick={{ disabled: true }}>
                <TransformComponent>
                  <img src={ARCHI_IMAGES[subIndex].file} alt={ARCHI_IMAGES[subIndex].label} className="w-full h-full object-contain cursor-zoom-in" onClick={() => openFullscreen(ARCHI_IMAGES[subIndex].file)} />
                </TransformComponent>
              </TransformWrapper>
            </div>
          </div>

          {fullscreen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70" onClick={closeFullscreen} role="button">
              <div className="mx-auto max-w-[95%] max-h-[95%]">
                <TransformWrapper initialScale={1} minScale={0.25} maxScale={8} wheel={{ step: 0.2 }}>
                  <TransformComponent>
                    <img src={fullscreen} alt="fullscreen" className="w-full h-full object-contain rounded" />
                  </TransformComponent>
                </TransformWrapper>
              </div>
              <button className="absolute top-6 right-6 rounded bg-white/90 px-3 py-1 text-sm" onClick={closeFullscreen}>Close</button>
            </div>
          )}
        </div>
      ) : (
        <div>
          <ArchitectureTraceView data={data} />
        </div>
      )}
    </div>
  );
}
