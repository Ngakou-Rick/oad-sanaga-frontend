import { BARRAGES, getBarrage, type BarrageMeta } from "@/config/barrages";
import type {
  BarrageId,
  BasinSnapshot,
  EtiageStatus,
  ReservoirPoint,
  ReservoirSeries,
  ReservoirSnapshot,
} from "@/types/barrage";
import { HM3_PER_M3S_MONTH, USE_MOCK, withLatency } from "./client";

// Debit entrant moyen annuel par reservoir (m3/s) - calage indicatif.
const MEAN_INFLOW: Record<BarrageId, number> = {
  "lom-pangar": 520,
  mbakaou: 430,
  mape: 150,
  bamendjin: 90,
};

// Regime tropical : hautes eaux ~septembre (index 8), basses eaux ~fevrier.
const PEAK_MONTH = 8;
const SEASONAL_AMPLITUDE = 0.85;

function seasonalFactor(monthIndex: number): number {
  const phase = ((monthIndex - PEAK_MONTH) / 12) * 2 * Math.PI;
  return 1 + SEASONAL_AMPLITUDE * Math.cos(phase);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Genere une serie hydrologique mensuelle deterministe. */
function buildSeries(meta: BarrageMeta, months = 36): ReservoirSeries {
  const mean = MEAN_INFLOW[meta.id];
  const floorHm3 = meta.capacityHm3 * 0.12;
  const points: ReservoirPoint[] = [];

  // Demarre a ~62% de la capacite utile.
  let vol = meta.capacityHm3 * 0.62;

  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

  for (let i = 0; i < months; i++) {
    const date = new Date(start.getFullYear(), start.getMonth() + i, 1);
    const m = date.getMonth();

    const qe = Math.round(clamp(mean * seasonalFactor(m), mean * 0.15, mean * 2.2));
    // Lacher cale sur la moyenne annuelle -> remplissage en saison humide,
    // tirage sur le stock en saison seche (logique de soutien d'etiage).
    const ql = Math.round(mean * (0.96 + 0.08 * Math.cos(((m - 2) / 12) * 2 * Math.PI)));

    vol = clamp(vol + (qe - ql) * HM3_PER_M3S_MONTH, floorHm3, meta.capacityHm3);

    points.push({
      date: date.toISOString().slice(0, 10),
      vol: Math.round(vol),
      qe,
      ql,
    });
  }

  return { barrageId: meta.id, capacityHm3: meta.capacityHm3, points };
}

function statusFromFill(fillRatio: number): EtiageStatus {
  if (fillRatio < 0.35) return "alert";
  if (fillRatio < 0.5) return "watch";
  return "normal";
}

function toSnapshot(series: ReservoirSeries): ReservoirSnapshot {
  const last = series.points[series.points.length - 1];
  const fillRatio = last.vol / series.capacityHm3;
  return {
    barrageId: series.barrageId,
    vol: last.vol,
    qe: last.qe,
    ql: last.ql,
    capacityHm3: series.capacityHm3,
    fillRatio,
    status: statusFromFill(fillRatio),
  };
}

function worstStatus(statuses: EtiageStatus[]): EtiageStatus {
  if (statuses.includes("alert")) return "alert";
  if (statuses.includes("watch")) return "watch";
  return "normal";
}

// ---------------------------------------------------------------------------
// API publique (asynchrone) - a brancher sur la Couche d'Inference en prod.
// ---------------------------------------------------------------------------

export async function fetchReservoirSeries(
  barrageId: string,
): Promise<ReservoirSeries> {
  const meta = getBarrage(barrageId);
  if (!meta) throw new Error(`Barrage inconnu: ${barrageId}`);

  if (USE_MOCK) return withLatency(buildSeries(meta));
  // Production : return fetch(`${API_BASE_URL}/barrages/${barrageId}/series`)...
  return buildSeries(meta);
}

export async function fetchReservoirSnapshot(
  barrageId: string,
): Promise<ReservoirSnapshot> {
  const series = await fetchReservoirSeries(barrageId);
  return toSnapshot(series);
}

// ---------------------------------------------------------------------------
// Acces synchrone pour les Server Components (cliche deterministe immediat).
// ---------------------------------------------------------------------------

export function getReservoirSnapshotSync(barrageId: string): ReservoirSnapshot {
  const meta = getBarrage(barrageId);
  if (!meta) throw new Error(`Barrage inconnu: ${barrageId}`);
  return toSnapshot(buildSeries(meta));
}

export function getBasinSnapshotSync(): BasinSnapshot {
  const reservoirs = BARRAGES.map((b) => getReservoirSnapshotSync(b.id));

  const totalCapacityHm3 = reservoirs.reduce((s, r) => s + r.capacityHm3, 0);
  const totalVolumeHm3 = reservoirs.reduce((s, r) => s + r.vol, 0);
  const totalInflow = reservoirs.reduce((s, r) => s + r.qe, 0);
  const totalRelease = reservoirs.reduce((s, r) => s + r.ql, 0);

  return {
    totalCapacityHm3,
    totalVolumeHm3,
    fillRatio: totalVolumeHm3 / totalCapacityHm3,
    totalInflow,
    totalRelease,
    status: worstStatus(reservoirs.map((r) => r.status)),
    reservoirs,
  };
}
