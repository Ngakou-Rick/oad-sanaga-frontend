import type { BarrageId } from "./barrage";

// Modeles de prevision disponibles dans la Couche d'Inference.
export type ForecastModel = "sarimax" | "prophet" | "cnn-bilstm";

export type ForecastHorizon =
  | "weekly"
  | "monthly"
  | "semi-monthly"
  | "seasonal"
  | "semi-seasonal";

// Variable cible d'une prevision.
export type ForecastTarget = "qe" | "vol";

// Un point de prevision avec bande d'incertitude P10-P90.
export interface ForecastPoint {
  /** Date ISO (premier jour du mois). */
  date: string;
  /** Observe (tronc historique recent), si disponible. */
  observed?: number;
  /** Mediane / P50. */
  p50: number;
  /** Borne basse P10. */
  p10: number;
  /** Borne haute P90. */
  p90: number;
  /** Largeur de bande pre-calculee (p90 - p10), pour l'aire empilee. */
  bandWidth: number;
}

export interface ForecastSeries {
  barrageId: BarrageId;
  model: ForecastModel;
  target: ForecastTarget;
  unit: string;
  points: ForecastPoint[];
}

// Resultat d'un scenario "What-If".
export interface ScenarioInput {
  barrageId: BarrageId;
  targetReleaseM3s: number;
  horizonMonths: number;
  inflowReductionPct: number;
}

export interface ScenarioResult {
  input: ScenarioInput;
  projectedVolumeHm3: number;
  fillRatio: number;
  etiageSupportDays: number;
  risk: "low" | "medium" | "high";
  projection: { date: string; vol: number }[];
}
