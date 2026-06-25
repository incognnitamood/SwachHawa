export const DISPLAY_LAYERS = [
  "motivation",
  "business",
  "application",
  "technology",
  "general",
] as const;

export type DisplayLayer = (typeof DISPLAY_LAYERS)[number];

export type TraceElement = {
  id: string;
  element_type: string;
  layer: string;
  name: string;
  description: string | null;
  displayLayer: DisplayLayer;
};

export type TraceEdge = {
  id: string;
  sourceId: string;
  targetId: string;
  relationshipType: string;
  label: string;
};

export type ArchitectureTraceData = {
  elements: TraceElement[];
  edges: TraceEdge[];
};

export const LAYER_LABELS: Record<DisplayLayer, string> = {
  motivation: "Motivation",
  business: "Business",
  application: "Application",
  technology: "Technology",
  general: "General",
};

export const LAYER_COLORS: Record<
  DisplayLayer,
  { bg: string; border: string; text: string; ring: string }
> = {
  motivation: {
    bg: "#faf5ff",
    border: "#9333ea",
    text: "#581c87",
    ring: "#c084fc",
  },
  business: {
    bg: "#fffbeb",
    border: "#d97706",
    text: "#92400e",
    ring: "#fbbf24",
  },
  application: {
    bg: "#f0fdfa",
    border: "#0d9488",
    text: "#115e59",
    ring: "#2dd4bf",
  },
  technology: {
    bg: "#eff6ff",
    border: "#2563eb",
    text: "#1e3a8a",
    ring: "#60a5fa",
  },
  general: {
    bg: "#f8fafc",
    border: "#64748b",
    text: "#334155",
    ring: "#94a3b8",
  },
};
