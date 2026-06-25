"use client";

import { useCallback, useMemo, useState } from "react";
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node,
  type NodeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { LayerFilter } from "@/components/architecture-trace/LayerFilter";
import { LabeledEdge } from "@/components/architecture-trace/LabeledEdge";
import { TraceNode } from "@/components/architecture-trace/TraceNode";
import {
  getDirectlyConnectedIds,
  layoutTraceNodes,
} from "@/lib/architecture-trace-layout";
import {
  DISPLAY_LAYERS,
  LAYER_COLORS,
  type ArchitectureTraceData,
  type DisplayLayer,
} from "@/lib/architecture-trace-types";

const nodeTypes = { traceNode: TraceNode };
const edgeTypes = { labeled: LabeledEdge };

type ArchitectureTraceViewProps = {
  data: ArchitectureTraceData;
};

export function ArchitectureTraceView({ data }: ArchitectureTraceViewProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [visibleLayers, setVisibleLayers] = useState<Set<DisplayLayer>>(
    () => new Set(DISPLAY_LAYERS),
  );

  const toggleLayer = useCallback((layer: DisplayLayer) => {
    setVisibleLayers((prev) => {
      const next = new Set(prev);
      if (next.has(layer)) {
        if (next.size === 1) return prev;
        next.delete(layer);
      } else {
        next.add(layer);
      }
      return next;
    });
  }, []);

  const connectedIds = useMemo(() => {
    if (!selectedNodeId) return null;
    return getDirectlyConnectedIds(selectedNodeId, data.edges);
  }, [selectedNodeId, data.edges]);

  const baseNodes = useMemo(
    () => layoutTraceNodes(data.elements),
    [data.elements],
  );

  const nodes: Node[] = useMemo(() => {
    return baseNodes.map((node) => {
      const displayLayer = node.data.displayLayer as DisplayLayer;
      const layerVisible = visibleLayers.has(displayLayer);
      const isSelected = selectedNodeId === node.id;
      const isNeighbor =
        connectedIds !== null &&
        connectedIds.has(node.id) &&
        node.id !== selectedNodeId;
      const dimmedBySelection =
        connectedIds !== null && !connectedIds.has(node.id);
      const dimmed = !layerVisible || dimmedBySelection;

      return {
        ...node,
        hidden: !layerVisible,
        data: {
          ...node.data,
          dimmed,
          selected: isSelected,
          neighbor: isNeighbor,
        },
      };
    });
  }, [baseNodes, visibleLayers, selectedNodeId, connectedIds]);

  const edges: Edge[] = useMemo(() => {
    return data.edges.map((edge) => {
      const source = data.elements.find((e) => e.id === edge.sourceId);
      const target = data.elements.find((e) => e.id === edge.targetId);
      const layerVisible =
        source &&
        target &&
        visibleLayers.has(source.displayLayer) &&
        visibleLayers.has(target.displayLayer);
      const connectionActive =
        connectedIds === null ||
        (connectedIds.has(edge.sourceId) && connectedIds.has(edge.targetId));

      return {
        id: edge.id,
        source: edge.sourceId,
        target: edge.targetId,
        type: "labeled",
        hidden: !layerVisible,
        data: {
          label: edge.label,
          dimmed: !layerVisible || !connectionActive,
        },
        markerEnd: {
          type: "arrowclosed" as const,
          width: 16,
          height: 16,
          color: "#64748b",
        },
        style: { stroke: "#64748b" },
      };
    });
  }, [data.edges, data.elements, visibleLayers, connectedIds]);

  const onNodeClick: NodeMouseHandler = useCallback((_event, node) => {
    setSelectedNodeId((current) => (current === node.id ? null : node.id));
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-widest text-mist-600">
          Enterprise Architecture
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-sky-900">
          Architecture Trace
        </h1>
        <p className="max-w-2xl text-sm text-sky-600/80">
          Full ArchiMate graph — {data.elements.length} elements,{" "}
          {data.edges.length} relationships. Click a node to trace direct
          connections.
        </p>
      </header>

      <LayerFilter visibleLayers={visibleLayers} onToggle={toggleLayer} />

      <div className="h-[640px] overflow-hidden rounded-xl border border-sky-200/80 bg-white shadow-sm">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.25}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={20} size={1} color="#e2e8f0" />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={(node) => {
              const layer = node.data?.displayLayer as DisplayLayer | undefined;
              return layer ? LAYER_COLORS[layer].border : "#94a3b8";
            }}
            maskColor="rgba(240, 249, 252, 0.75)"
            className="!rounded-md !border !border-sky-200"
          />
        </ReactFlow>
      </div>

      {selectedNodeId && (
        <p className="text-xs text-sky-600/80">
          Showing direct connections for{" "}
          <span className="font-medium text-sky-900">
            {data.elements.find((e) => e.id === selectedNodeId)?.name}
          </span>
          . Click the canvas or the same node to reset.
        </p>
      )}
    </div>
  );
}
