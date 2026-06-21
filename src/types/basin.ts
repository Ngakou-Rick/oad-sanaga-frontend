import type { BarrageId } from "./barrage";

// Graphe de propagation du bassin (time-lag). Source unique alimentant la
// topologie (Supervision), le routage (Prescriptions) et la projection
// decalee (Simulateur).

export type BasinNodeKind = "dam" | "station" | "plant" | "target";

export interface BasinNode {
  id: string;
  label: string;
  kind: BasinNodeKind;
  /** Etiquette de delai telle qu'affichee (ex. "j+7", "j", "j-16h"). */
  jLabel: string;
  /** Delai d'acheminement vers Edea, en heures (base de calcul du time-lag). */
  lagToEdeaH: number;
  /** Cours d'eau principal au noeud. */
  river?: string;
  /** Affluents non regules confluant a ce noeud. */
  tributaries?: string[];
  /** Coord normalisee 0..100 (gauche -> droite). */
  x: number;
  /** Coord normalisee 0..100 (amont en haut -> aval en bas). */
  y: number;
  /** Renseigne si kind === "dam". */
  barrageId?: BarrageId;
}

export interface BasinEdge {
  from: string;
  to: string;
  river?: string;
}

export interface BasinGraph {
  nodes: BasinNode[];
  edges: BasinEdge[];
}
