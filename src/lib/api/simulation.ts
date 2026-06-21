import { DAM_NODES } from "@/config/basin-graph";
import type {
  RiskLevel,
  SimulatorOutflows,
  SimulatorPoint,
  SimulatorResult,
  SimulatorWarning,
} from "@/types/simulation";
import {
  ECO_MIN_FLOW_M3S,
  FLOOD_THRESHOLD_EDEA_M3S,
  SIM_HORIZON_H,
  SIM_STEP_H,
  USE_MOCK,
  withLatency,
} from "./client";
import { getReservoirSnapshotSync } from "./barrages";

// Apport de base non regule a Edea (affluents : Mbam, Kim, Noun, Ouem...).
const BASE_INFLOW_EDEA_M3S = 300;
// Attenuation de propagation (pertes de chenal).
const ROUTING_ATTENUATION = 0.92;
// Conversion debit -> puissance (hauteur de chute moyenne, rendement).
const MW_PER_M3S = 0.46;

/** Debit route a Edea a l'instant t (heures) pour un jeu de lachers. */
function routedFlowAt(releases: SimulatorOutflows, t: number): number {
  let q = BASE_INFLOW_EDEA_M3S;
  for (const dam of DAM_NODES) {
    const lag = dam.lagToEdeaH;
    if (t >= lag && dam.barrageId) {
      const ramp = Math.min(1, (t - lag) / 24); // montee sur 24 h
      q += (releases[dam.barrageId] ?? 0) * ROUTING_ATTENUATION * ramp;
    }
  }
  return Math.round(q);
}

/**
 * Projection lag-aware a Edea : compare la trajectoire recommandee par
 * L'Oracle (point de fonctionnement courant) a celle issue des lachers
 * operateur, en tenant compte des delais d'acheminement de chaque barrage.
 */
export async function runBasinScenario(
  outflows: SimulatorOutflows,
  compliance: { ecoMinFlow: boolean; floodWarning: boolean },
): Promise<SimulatorResult> {
  // Trajectoire de reference = lachers actuels (recommandation implicite).
  const oracleReleases = DAM_NODES.reduce((acc, dam) => {
    if (dam.barrageId) acc[dam.barrageId] = getReservoirSnapshotSync(dam.barrageId).ql;
    return acc;
  }, {} as SimulatorOutflows);

  const projection: SimulatorPoint[] = [];
  for (let t = 0; t <= SIM_HORIZON_H; t += SIM_STEP_H) {
    projection.push({
      t,
      oracle: routedFlowAt(oracleReleases, t),
      simulated: routedFlowAt(outflows, t),
    });
  }

  const peakSim = Math.max(...projection.map((p) => p.simulated));
  const peakOracle = Math.max(...projection.map((p) => p.oracle));
  const peakDeltaVsOraclePct = Math.round(
    ((peakSim - peakOracle) / Math.max(peakOracle, 1)) * 100,
  );

  const totalRelease = Object.values(outflows).reduce((s, v) => s + v, 0);
  const powerCapacityMW = Math.round(totalRelease * MW_PER_M3S);

  // Conformite & avertissements.
  const warnings: SimulatorWarning[] = [];
  const ecoViolations = DAM_NODES.filter(
    (d) => d.barrageId && (outflows[d.barrageId] ?? 0) < ECO_MIN_FLOW_M3S,
  );
  if (compliance.ecoMinFlow && ecoViolations.length > 0) {
    warnings.push({
      id: "eco-min-flow",
      level: "critical",
      messageKey: "warnEcoMin",
      params: {
        min: ECO_MIN_FLOW_M3S,
        dams: ecoViolations.map((d) => d.label).join(", "),
      },
    });
  }
  if (compliance.floodWarning && peakSim > FLOOD_THRESHOLD_EDEA_M3S) {
    warnings.push({
      id: "flood",
      level: "critical",
      messageKey: "warnFlood",
      params: { peak: peakSim, threshold: FLOOD_THRESHOLD_EDEA_M3S },
    });
  }
  if (warnings.length === 0) {
    warnings.push({ id: "ok", level: "ok", messageKey: "warnOk" });
  }

  const risk: RiskLevel = warnings.some((w) => w.level === "critical")
    ? "high"
    : peakDeltaVsOraclePct > 10
      ? "medium"
      : "low";

  const result: SimulatorResult = {
    projection,
    peakDischargeM3s: peakSim,
    peakDeltaVsOraclePct,
    powerCapacityMW,
    risk,
    warnings,
  };

  if (USE_MOCK) return withLatency(result, 700);
  return result;
}
