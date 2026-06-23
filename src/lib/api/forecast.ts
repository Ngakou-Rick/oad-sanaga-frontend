import { getBarrage } from "@/config/barrages";
import type {
  ForecastHorizon,
  ForecastModel,
  ForecastPoint,
  ForecastSeries,
  ScenarioInput,
  ScenarioResult,
} from "@/types/forecast";
import type { OracleRegime } from "@/types/prescription";
import { HM3_PER_M3S_MONTH, USE_MOCK, withLatency } from "./client";
import { fetchReservoirSeries, getReservoirSnapshotSync } from "./barrages";

// Resserrement de la bande d'incertitude selon le modele.
const MODEL_BAND_FACTOR: Record<ForecastModel, number> = {
  "cnn-bilstm": 0.8, // attention -> bandes plus serrees
  sarimax: 1.0,
  prophet: 1.1,
};

// Effet du regime hydrologique sur le niveau et l'incertitude.
const REGIME_FACTOR: Record<OracleRegime, { level: number; band: number }> = {
  average: { level: 1.0, band: 1.0 },
  dry: { level: 0.82, band: 1.18 },
  wet: { level: 1.18, band: 1.1 },
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Prevision du debit entrant (QE) avec bande P10-P90 sur 12 mois. */
export async function fetchForecast(
  barrageId: string,
  model: ForecastModel,
  regime: OracleRegime = "average",
  _horizon: ForecastHorizon = "monthly", // unused in mock
): Promise<ForecastSeries> {
  void _horizon;
  const meta = getBarrage(barrageId);
  if (!meta) throw new Error(`Barrage inconnu: ${barrageId}`);

  const series = await fetchReservoirSeries(barrageId);
  const tail = series.points.slice(-6); // tronc observe recent
  const band = MODEL_BAND_FACTOR[model];
  const reg = REGIME_FACTOR[regime];

  const points: ForecastPoint[] = [];

  // Partie observee (bandes nulles).
  for (const p of tail) {
    points.push({
      date: p.date,
      observed: p.qe,
      p50: p.qe,
      p10: p.qe,
      p90: p.qe,
      bandWidth: 0,
    });
  }

  // Partie prevue : prolonge la saisonnalite, bandes croissantes avec l'horizon.
  const last = tail[tail.length - 1];
  const base = new Date(last.date);
  const meanRecent =
    tail.reduce((s, p) => s + p.qe, 0) / Math.max(tail.length, 1);

  for (let h = 1; h <= 12; h++) {
    const date = new Date(base.getFullYear(), base.getMonth() + h, 1);
    const m = date.getMonth();
    const phase = ((m - 8) / 12) * 2 * Math.PI;
    const p50 = Math.round(
      meanRecent * reg.level * (1 + 0.7 * Math.cos(phase)),
    );

    const halfWidth = p50 * band * reg.band * (0.1 + 0.045 * h);
    const p10 = Math.round(clamp(p50 - halfWidth, 0, Infinity));
    const p90 = Math.round(p50 + halfWidth);

    points.push({
      date: date.toISOString().slice(0, 10),
      p50,
      p10,
      p90,
      bandWidth: p90 - p10,
    });
  }

  const result: ForecastSeries = {
    barrageId: meta.id,
    model,
    target: "qe",
    unit: "m3/s",
    points,
  };

  if (USE_MOCK) return withLatency(result);
  return result;
}

/** Evalue un scenario de gestion "What-If" mono-reservoir sur l'horizon demande. */
export async function runScenario(input: ScenarioInput): Promise<ScenarioResult> {
  const meta = getBarrage(input.barrageId);
  if (!meta) throw new Error(`Barrage inconnu: ${input.barrageId}`);

  const snapshot = getReservoirSnapshotSync(input.barrageId);
  const floorHm3 = meta.capacityHm3 * 0.12;
  const reduction = 1 - input.inflowReductionPct / 100;

  let vol = snapshot.vol;
  const projection: { date: string; vol: number }[] = [];
  const now = new Date();

  for (let h = 1; h <= input.horizonMonths; h++) {
    const date = new Date(now.getFullYear(), now.getMonth() + h, 1);
    const m = date.getMonth();
    const phase = ((m - 8) / 12) * 2 * Math.PI;
    const qe = snapshot.qe * (1 + 0.7 * Math.cos(phase)) * reduction;

    vol = clamp(
      vol + (qe - input.targetReleaseM3s) * HM3_PER_M3S_MONTH,
      floorHm3,
      meta.capacityHm3,
    );
    projection.push({ date: date.toISOString().slice(0, 10), vol: Math.round(vol) });
  }

  const usableHm3 = Math.max(vol - floorHm3, 0);
  const etiageSupportDays = Math.round(
    (usableHm3 * 1_000_000) / Math.max(input.targetReleaseM3s, 1) / 86_400,
  );

  const fillRatio = vol / meta.capacityHm3;
  const risk =
    fillRatio < 0.3 || etiageSupportDays < 45
      ? "high"
      : fillRatio < 0.5 || etiageSupportDays < 90
        ? "medium"
        : "low";

  const result: ScenarioResult = {
    input,
    projectedVolumeHm3: Math.round(vol),
    fillRatio,
    etiageSupportDays,
    risk,
    projection,
  };

  if (USE_MOCK) return withLatency(result, 600);
  return result;
}
