"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import {
  LAYER_COLORS,
  type DisplayLayer,
} from "@/lib/architecture-trace-types";

export type TraceNodeData = {
  label: string;
  elementType: string;
  displayLayer: DisplayLayer;
  description: string | null;
  dimmed?: boolean;
  selected?: boolean;
  neighbor?: boolean;
};

function TraceNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as TraceNodeData;
  const colors = LAYER_COLORS[nodeData.displayLayer];
  const opacity = nodeData.dimmed ? 0.22 : 1;

  return (
    <div
      className="rounded-lg border-2 px-3 py-2 shadow-sm transition-opacity duration-200"
      style={{
        width: 196,
        backgroundColor: colors.bg,
        borderColor: colors.border,
        color: colors.text,
        opacity,
        boxShadow: selected || nodeData.selected
          ? `0 0 0 2px ${colors.ring}`
          : undefined,
      }}
      title={nodeData.description ?? undefined}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-2 !bg-white"
        style={{ borderColor: colors.border }}
      />
      <p className="line-clamp-2 text-[11px] font-semibold leading-snug">
        {nodeData.label}
      </p>
      <p className="mt-0.5 truncate text-[9px] uppercase tracking-wide opacity-70">
        {nodeData.elementType.replace(/_/g, " ")}
      </p>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-2 !bg-white"
        style={{ borderColor: colors.border }}
      />
    </div>
  );
}

export const TraceNode = memo(TraceNodeComponent);
