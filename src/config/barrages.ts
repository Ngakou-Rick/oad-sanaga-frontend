import type { BarrageId } from "@/types/barrage";

// Metadonnees physiques des 4 barrages-reservoirs piloteurs du bassin.
// Capacite = capacite utile (hm3). BV = surface du bassin versant (km2).
// Les annees de mise en service sont indicatives.
export interface BarrageMeta {
  id: BarrageId;
  /** Nom propre (non traduit). */
  name: string;
  /** Cours d'eau regule. */
  river: string;
  /** Capacite utile (hm3). */
  capacityHm3: number;
  /** Bassin versant controle (km2). */
  watershedKm2: number;
  /** Annee de mise en service (indicative). */
  commissioned: number;
  /** Reservoir phare du dispositif. */
  flagship?: boolean;
}

export const BARRAGES: BarrageMeta[] = [
  {
    id: "lom-pangar",
    name: "Lom Pangar",
    river: "Lom",
    capacityHm3: 6200,
    watershedKm2: 19700,
    commissioned: 2015,
    flagship: true,
  },
  {
    id: "mbakaou",
    name: "Mbakaou",
    river: "Djerem",
    capacityHm3: 2600,
    watershedKm2: 20400,
    commissioned: 1969,
  },
  {
    id: "mape",
    name: "Mape",
    river: "Mape",
    capacityHm3: 3300,
    watershedKm2: 4020,
    commissioned: 1988,
  },
  {
    id: "bamendjin",
    name: "Bamendjin",
    river: "Noun",
    capacityHm3: 1800,
    watershedKm2: 2190,
    commissioned: 1975,
  },
];

const BY_ID = new Map<BarrageId, BarrageMeta>(BARRAGES.map((b) => [b.id, b]));

export function getBarrage(id: string): BarrageMeta | undefined {
  return BY_ID.get(id as BarrageId);
}

export const TOTAL_CAPACITY_HM3 = BARRAGES.reduce(
  (sum, b) => sum + b.capacityHm3,
  0,
);
