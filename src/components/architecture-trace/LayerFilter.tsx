"use client";

import {
  DISPLAY_LAYERS,
  LAYER_COLORS,
  LAYER_LABELS,
  type DisplayLayer,
} from "@/lib/architecture-trace-types";

type LayerFilterProps = {
  visibleLayers: Set<DisplayLayer>;
  onToggle: (layer: DisplayLayer) => void;
};

export function LayerFilter({ visibleLayers, onToggle }: LayerFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-600">
        Layers
      </span>
      {DISPLAY_LAYERS.map((layer) => {
        const active = visibleLayers.has(layer);
        const colors = LAYER_COLORS[layer];

        return (
          <button
            key={layer}
            type="button"
            onClick={() => onToggle(layer)}
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all"
            style={{
              backgroundColor: active ? colors.bg : "#fff",
              borderColor: active ? colors.border : "#cbd5e1",
              color: active ? colors.text : "#64748b",
              opacity: active ? 1 : 0.65,
            }}
            aria-pressed={active}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: colors.border }}
              aria-hidden
            />
            {LAYER_LABELS[layer]}
          </button>
        );
      })}
    </div>
  );
}
