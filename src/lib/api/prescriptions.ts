import { BARRAGES } from "@/config/barrages";
import { getDamLagH } from "@/config/basin-graph";
import type {
  Anomaly,
  DownstreamImpact,
  Prescription,
  PrescriptionAction,
  SystemStatus,
} from "@/types/prescription";
import { ECO_MIN_FLOW_M3S, USE_MOCK, withLatency } from "./client";
import { getBasinSnapshotSync, getReservoirSnapshotSync } from "./barrages";

const STATION_ID: Record<string, string> = {
  "lom-pangar": "LP-001",
  mbakaou: "MB-014",
  mape: "MP-024",
  bamendjin: "BM-031",
};

function round10(v: number): number {
  return Math.round(v / 10) * 10;
}

/** Derive une prescription MPC plausible et deterministe par reservoir. */
function buildPrescription(barrageId: string): Prescription {
  const snap = getReservoirSnapshotSync(barrageId);
  const current = Math.round(snap.ql);
  const fill = snap.fillRatio;

  let action: PrescriptionAction = "maintenir";
  let adjustment = 0;

  if (fill > 0.95) {
    action = "ouvrir";
    adjustment = round10(Math.max(50, current * 0.12));
  } else if (fill < 0.35) {
    action = "reduire";
    const room = Math.max(current - ECO_MIN_FLOW_M3S, 0);
    adjustment = -round10(Math.min(room, current * 0.1));
  }

  const target = Math.max(ECO_MIN_FLOW_M3S, current + adjustment);
  const leadTimeH = getDamLagH(snap.barrageId);

  const rationale =
    action === "ouvrir"
      ? `Remplissage eleve (${Math.round(fill * 100)}%) : soutien aval anticipe (effet a Edea sous ${Math.round(leadTimeH / 24)} j).`
      : action === "reduire"
        ? `Remplissage bas (${Math.round(fill * 100)}%) : conservation du stock, lacher reduit au plancher utile.`
        : `Trajectoire conforme a l'optimum MPC : maintien du debit courant.`;

  return {
    barrageId: snap.barrageId,
    stationId: STATION_ID[barrageId] ?? barrageId.toUpperCase(),
    action,
    currentFlowM3s: current,
    targetFlowM3s: Math.round(target),
    adjustmentM3s: adjustment,
    leadTimeH,
    status: "pending",
    rationale,
  };
}

export async function fetchPrescriptions(): Promise<Prescription[]> {
  const result = BARRAGES.map((b) => buildPrescription(b.id));
  if (USE_MOCK) return withLatency(result, 400);
  return result;
}

export function getSystemStatusSync(): SystemStatus {
  const basin = getBasinSnapshotSync();
  return {
    gridFrequencyHz: 50.02,
    reservoirCapacityPct: Math.round(basin.fillRatio * 100),
    networkDemand: "moderate",
  };
}

export function getAnomaliesSync(): Anomaly[] {
  return [
    {
      id: "night-flow-surge",
      severity: "warning",
      title: "Surcote de debit nocturne",
      detail: "Pic de +220 m3/s detecte a la station de Nachtigal.",
      station: "Nachtigal",
    },
    {
      id: "sensor-telemetry",
      severity: "info",
      title: "Telemetrie capteur incoherente",
      detail: "Donnees intermittentes du reservoir de Mbakaou.",
      station: "Mbakaou",
    },
  ];
}

export function getDownstreamImpactsSync(): DownstreamImpact[] {
  return [
    { id: "edea", label: "Edea Hydro", status: "nominal", kind: "hydro" },
    { id: "song-loulou", label: "Song Loulou", status: "optimizing", kind: "hydro" },
    { id: "rice", label: "Agriculture (riz)", status: "watch", kind: "agriculture" },
  ];
}
