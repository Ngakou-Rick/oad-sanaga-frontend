import type { BarrageId } from "./barrage";

// Contrat du simulateur What-If (projection lag-aware a Edea).

export type SimulatorOutflows = Record<BarrageId, number>;
export type SimulatorView = "flow" | "energy";
export type RiskLevel = "low" | "medium" | "high";

/** Point de projection : t en heures depuis maintenant. */
export interface SimulatorPoint {
  t: number;
  /** Trajectoire recommandee par L'Oracle (debit a Edea, m3/s). */
  oracle: number;
  /** Trajectoire simulee a partir des lachers operateur (m3/s). */
  simulated: number;
}

export interface SimulatorWarning {
  id: string;
  level: "ok" | "warning" | "critical";
  messageKey: string;
  params?: Record<string, string | number>;
}

export interface SimulatorResult {
  projection: SimulatorPoint[];
  peakDischargeM3s: number;
  peakDeltaVsOraclePct: number;
  powerCapacityMW: number;
  risk: RiskLevel;
  warnings: SimulatorWarning[];
}
