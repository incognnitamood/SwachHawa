import { getSupabase } from "@/lib/supabase";
import type {
  ArchitectureTraceData,
  DisplayLayer,
  TraceEdge,
  TraceElement,
} from "@/lib/architecture-trace-types";

function mapElement(row: Record<string, unknown>): TraceElement {
  return {
    id: row.id as string,
    element_type: row.element_type as string,
    layer: row.layer as string,
    name: row.name as string,
    description: (row.description as string | null) ?? null,
    displayLayer: toDisplayLayer(row.layer as string),
  };
}

export function toDisplayLayer(dbLayer: string): DisplayLayer {
  switch (dbLayer) {
    case "motivation":
    case "outcome":
      return "motivation";
    case "business":
      return "business";
    case "application":
      return "application";
    case "technology":
      return "technology";
    case "process":
    case "data":
    default:
      return "general";
  }
}

export async function fetchArchitectureTraceData(): Promise<ArchitectureTraceData | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const [elementsRes, relationshipsRes, typesRes] = await Promise.all([
    supabase.from("ea_elements").select("*").order("name"),
    supabase.from("ea_relationships").select("*"),
    supabase.from("relationship_types").select("*"),
  ]);

  if (elementsRes.error) throw elementsRes.error;
  if (relationshipsRes.error) throw relationshipsRes.error;
  if (typesRes.error) throw typesRes.error;

  const labelByType = new Map(
    (typesRes.data ?? []).map((row) => [row.type_id as string, row.label as string]),
  );

  const elements = (elementsRes.data ?? []).map(mapElement);

  const edges: TraceEdge[] = (relationshipsRes.data ?? []).map((row) => ({
    id: row.id as string,
    sourceId: row.source_id as string,
    targetId: row.target_id as string,
    relationshipType: row.relationship_type as string,
    label: labelByType.get(row.relationship_type as string) ?? row.relationship_type,
  }));

  return { elements, edges };
}
