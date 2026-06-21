import type { EtiageStatus } from "@/types/barrage";

// Statut operationnel d'un reservoir (vocabulaire du poste de conduite).
export type ReservoirOpStatus =
  | "optimal"
  | "stabilized"
  | "optimizing"
  | "drawdown"
  | "refilling"
  | "spilling"
  | "critical";

/** Jeton de couleur de statut (mappe sur les tokens CSS --status-*). */
export type StatusToken = "ok" | "info" | "watch" | "critical" | "spilling";

const OP_TOKEN: Record<ReservoirOpStatus, StatusToken> = {
  optimal: "ok",
  stabilized: "ok",
  optimizing: "info",
  refilling: "info",
  drawdown: "watch",
  spilling: "spilling",
  critical: "critical",
};

export function opStatusToken(status: ReservoirOpStatus): StatusToken {
  return OP_TOKEN[status];
}

/** Derive un statut operationnel a partir du remplissage et de la tendance. */
export function reservoirOpStatus(
  fillRatio: number,
  trendPct: number,
): ReservoirOpStatus {
  if (fillRatio > 1) return "spilling";
  if (fillRatio < 0.25) return "critical";
  if (fillRatio < 0.45) return trendPct >= 0 ? "refilling" : "drawdown";
  if (fillRatio < 0.6) return "optimizing";
  if (trendPct < -2) return "drawdown";
  if (trendPct > 2) return "refilling";
  return fillRatio >= 0.85 ? "stabilized" : "optimal";
}

/** Jeton de couleur pour le statut d'etiage du bassin. */
export function etiageToken(status: EtiageStatus): StatusToken {
  if (status === "alert") return "critical";
  if (status === "watch") return "watch";
  return "ok";
}
