import type { Node } from "@xyflow/react";
import type { TraceElement } from "@/lib/architecture-trace-types";
import { DISPLAY_LAYERS } from "@/lib/architecture-trace-types";

const NODE_WIDTH = 196;
const H_GAP = 28;
const ROW_HEIGHT = 130;
const ROW_START_Y = 0;

export function layoutTraceNodes(elements: TraceElement[]): Node[] {
  const byLayer = new Map<string, TraceElement[]>();

  for (const layer of DISPLAY_LAYERS) {
    byLayer.set(layer, []);
  }

  for (const element of elements) {
    byLayer.get(element.displayLayer)?.push(element);
  }

  const nodes: Node[] = [];

  DISPLAY_LAYERS.forEach((layer, rowIndex) => {
    const rowElements = byLayer.get(layer) ?? [];
    rowElements.sort((a, b) => a.name.localeCompare(b.name));

    const rowWidth =
      rowElements.length * NODE_WIDTH + Math.max(0, rowElements.length - 1) * H_GAP;
    const startX = -rowWidth / 2 + NODE_WIDTH / 2;

    rowElements.forEach((element, colIndex) => {
      nodes.push({
        id: element.id,
        type: "traceNode",
        position: {
          x: startX + colIndex * (NODE_WIDTH + H_GAP),
          y: ROW_START_Y + rowIndex * ROW_HEIGHT,
        },
        data: {
          label: element.name,
          elementType: element.element_type,
          displayLayer: element.displayLayer,
          description: element.description,
        },
      });
    });
  });

  return nodes;
}

export function getDirectlyConnectedIds(
  nodeId: string,
  edges: { sourceId: string; targetId: string }[],
): Set<string> {
  const connected = new Set<string>([nodeId]);

  for (const edge of edges) {
    if (edge.sourceId === nodeId) connected.add(edge.targetId);
    if (edge.targetId === nodeId) connected.add(edge.sourceId);
  }

  return connected;
}
