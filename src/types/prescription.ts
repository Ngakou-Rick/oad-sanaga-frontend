import type { BarrageId } from "./barrage";

// Sorties de la Couche d'Optimisation (MPC) et signaux associes.

export type PrescriptionAction = "maintenir" | "ouvrir" | "reduire";
export type PrescriptionStatus = "pending" | "validated" | "applied";

export interface Prescription {
  barrageId: BarrageId;
  stationId: string;
  action: PrescriptionAction;
  currentFlowM3s: number;
  targetFlowM3s: number;
  /** Ajustement signe (m3/s) : > 0 ouvrir, < 0 reduire, 0 maintenir. */
  adjustmentM3s: number;
  /** Delai d'acheminement de l'effet jusqu'a Edea (heures). */
  leadTimeH: number;
  status: PrescriptionStatus;
  rationale: string;
}

// Regime hydrologique de la prevision (L'Oracle).
export type OracleRegime = "average" | "dry" | "wet";

export type AnomalySeverity = "warning" | "info";
export interface Anomaly {
  id: string;
  severity: AnomalySeverity;
  title: string;
  detail: string;
  station: string;
}

export type ImpactStatus = "nominal" | "optimizing" | "watch" | "critical";
export type ImpactKind = "hydro" | "agriculture" | "city";
export interface DownstreamImpact {
  id: string;
  label: string;
  status: ImpactStatus;
  kind: ImpactKind;
}

export interface SystemStatus {
  gridFrequencyHz: number;
  reservoirCapacityPct: number;
  networkDemand: "low" | "moderate" | "high";
}
