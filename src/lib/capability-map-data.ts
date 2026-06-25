import { getSupabase } from "@/lib/supabase";
import type { EaElement, EaRelationship, LinkedProcess } from "@/lib/types";

export type CapabilityCardData = EaElement & {
  linkedProcesses: LinkedProcess[];
};

export type CapabilityMapData = {
  capabilities: CapabilityCardData[];
};

const PROCESS_LINK_TYPES = new Set(["realizes", "supports"]);

function mapElement(row: Record<string, unknown>): EaElement {
  return {
    id: row.id as string,
    element_type: row.element_type as string,
    layer: row.layer as string,
    name: row.name as string,
    description: (row.description as string | null) ?? null,
  };
}

function isProcess(element: EaElement): boolean {
  return element.element_type === "process";
}

function findLinkedProcesses(
  capabilityId: string,
  relationships: EaRelationship[],
  elementsById: Map<string, EaElement>,
): LinkedProcess[] {
  const linked = new Map<string, LinkedProcess>();

  for (const rel of relationships) {
    if (!PROCESS_LINK_TYPES.has(rel.relationship_type)) continue;

    const type = rel.relationship_type as "realizes" | "supports";

    if (rel.source_id === capabilityId) {
      const peer = elementsById.get(rel.target_id);
      if (peer && isProcess(peer)) {
        linked.set(peer.id, {
          id: peer.id,
          name: peer.name,
          relationshipType: type,
        });
      }
    }

    if (rel.target_id === capabilityId) {
      const peer = elementsById.get(rel.source_id);
      if (peer && isProcess(peer)) {
        linked.set(peer.id, {
          id: peer.id,
          name: peer.name,
          relationshipType: type,
        });
      }
    }
  }

  return [...linked.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchCapabilityMapData(): Promise<CapabilityMapData | null> {
  const supabase = getSupabase();
  if (!supabase) return null;

  const [capabilitiesRes, relationshipsRes, elementsRes] = await Promise.all([
    supabase
      .from("ea_elements")
      .select("*")
      .in("element_type", ["business_capability", "capability"])
      .eq("layer", "business")
      .order("name"),
    supabase
      .from("ea_relationships")
      .select("*")
      .in("relationship_type", ["realizes", "supports"]),
    supabase.from("ea_elements").select("*"),
  ]);

  if (capabilitiesRes.error)
    throw new Error(capabilitiesRes.error.message ?? String(capabilitiesRes.error));
  if (relationshipsRes.error)
    throw new Error(relationshipsRes.error.message ?? String(relationshipsRes.error));
  if (elementsRes.error)
    throw new Error(elementsRes.error.message ?? String(elementsRes.error));

  const capabilities = (capabilitiesRes.data ?? []).map(mapElement);
  const relationships: EaRelationship[] = (relationshipsRes.data ?? []).map(
    (row) => ({
      id: row.id,
      source_id: row.source_id,
      target_id: row.target_id,
      relationship_type: row.relationship_type,
    }),
  );
  const elementsById = new Map(
    (elementsRes.data ?? []).map((row) => [row.id as string, mapElement(row)]),
  );

  return {
    capabilities: capabilities.map((capability) => ({
      ...capability,
      linkedProcesses: findLinkedProcesses(
        capability.id,
        relationships,
        elementsById,
      ),
    })),
  };
}
