import type { BarrageId } from "@/types/barrage";
import type { BasinGraph, BasinNode } from "@/types/basin";

// Topologie canonique du bassin de la Sanaga (d'apres le diagramme de
// propagation EDC). Les delais sont releves par rapport a Edea (E0).
// Conversion : j = 24 h. Edea E0 = reference aval (j-16h).

export const BASIN_GRAPH: BasinGraph = {
  nodes: [
    // --- Barrages-reservoirs (amont) ---
    {
      id: "mbakaou",
      label: "Mbakaou",
      kind: "dam",
      barrageId: "mbakaou",
      jLabel: "j+7",
      lagToEdeaH: 184,
      river: "Djerem",
      x: 55,
      y: 4,
    },
    {
      id: "lom-pangar",
      label: "Lom Pangar",
      kind: "dam",
      barrageId: "lom-pangar",
      jLabel: "j+6",
      lagToEdeaH: 160,
      river: "Lom",
      x: 82,
      y: 13,
    },
    {
      id: "mape",
      label: "Mape",
      kind: "dam",
      barrageId: "mape",
      jLabel: "j+5",
      lagToEdeaH: 136,
      river: "Mape",
      x: 27,
      y: 16,
    },
    {
      id: "bamendjin",
      label: "Bamendjin",
      kind: "dam",
      barrageId: "bamendjin",
      jLabel: "j+5",
      lagToEdeaH: 136,
      river: "Noun",
      x: 9,
      y: 27,
    },
    // --- Stations / confluences (Sanaga et branches) ---
    {
      id: "mapou",
      label: "Mapou",
      kind: "station",
      jLabel: "j+4",
      lagToEdeaH: 112,
      tributaries: ["Kim"],
      x: 30,
      y: 38,
    },
    {
      id: "goyoum",
      label: "Goyoum",
      kind: "station",
      jLabel: "j+5",
      lagToEdeaH: 136,
      river: "Sanaga",
      x: 60,
      y: 41,
    },
    {
      id: "bayomen",
      label: "Bayomen",
      kind: "station",
      jLabel: "j+3",
      lagToEdeaH: 88,
      x: 22,
      y: 56,
    },
    {
      id: "goura",
      label: "Goura",
      kind: "station",
      jLabel: "j+2",
      lagToEdeaH: 64,
      tributaries: ["Mbam"],
      x: 41,
      y: 62,
    },
    {
      id: "elang",
      label: "Elang",
      kind: "station",
      jLabel: "j+2",
      lagToEdeaH: 64,
      river: "Sanaga",
      x: 58,
      y: 65,
    },
    {
      id: "kikot",
      label: "Kikot",
      kind: "station",
      jLabel: "j+1",
      lagToEdeaH: 40,
      x: 58,
      y: 75,
    },
    {
      id: "songmbengue",
      label: "Songmbengue",
      kind: "station",
      jLabel: "j",
      lagToEdeaH: 16,
      x: 58,
      y: 83,
    },
    {
      id: "sll",
      label: "Song Loulou aval",
      kind: "plant",
      jLabel: "j-4h",
      lagToEdeaH: 12,
      tributaries: ["Ouem"],
      x: 58,
      y: 90,
    },
    {
      id: "edea",
      label: "Edea E0",
      kind: "target",
      jLabel: "j-16h",
      lagToEdeaH: 0,
      river: "Sanaga",
      x: 58,
      y: 97,
    },
  ],
  edges: [
    { from: "mbakaou", to: "goyoum", river: "Djerem" },
    { from: "lom-pangar", to: "goyoum", river: "Lom & Pangar" },
    { from: "goyoum", to: "elang", river: "Sanaga" },
    { from: "mape", to: "mapou", river: "Mape" },
    { from: "mapou", to: "bayomen" },
    { from: "bamendjin", to: "bayomen", river: "Noun" },
    { from: "bayomen", to: "goura" },
    { from: "goura", to: "elang", river: "Mbam" },
    { from: "elang", to: "kikot" },
    { from: "kikot", to: "songmbengue" },
    { from: "songmbengue", to: "sll" },
    { from: "sll", to: "edea" },
  ],
};

const NODE_BY_ID = new Map<string, BasinNode>(
  BASIN_GRAPH.nodes.map((n) => [n.id, n]),
);

export function getBasinNode(id: string): BasinNode | undefined {
  return NODE_BY_ID.get(id);
}

export const DAM_NODES: BasinNode[] = BASIN_GRAPH.nodes.filter(
  (n) => n.kind === "dam",
);

/** Delai d'acheminement (heures) d'un barrage jusqu'a Edea. */
export function getDamLagH(barrageId: BarrageId): number {
  const node = BASIN_GRAPH.nodes.find((n) => n.barrageId === barrageId);
  return node?.lagToEdeaH ?? 0;
}
