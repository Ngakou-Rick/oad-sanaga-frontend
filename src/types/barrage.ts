// Identifiants stables des barrages-reservoirs du bassin de la Sanaga.
export type BarrageId = "lom-pangar" | "mbakaou" | "mape" | "bamendjin";

// Etat hydrologique de surveillance (soutien d'etiage).
export type EtiageStatus = "normal" | "watch" | "alert";

// Un point de serie hydrologique mensuel pour un reservoir.
export interface ReservoirPoint {
  /** Date ISO (premier jour du mois). */
  date: string;
  /** Volume stocke (hm3). */
  vol: number;
  /** Debit entrant - QE (m3/s). */
  qe: number;
  /** Debit lache - QL (m3/s). */
  ql: number;
}

// Serie complete + cliche courant pour un reservoir.
export interface ReservoirSeries {
  barrageId: BarrageId;
  capacityHm3: number;
  points: ReservoirPoint[];
}

// Cliche instantane d'un reservoir (derniere observation).
export interface ReservoirSnapshot {
  barrageId: BarrageId;
  vol: number;
  qe: number;
  ql: number;
  capacityHm3: number;
  fillRatio: number; // vol / capacite
  status: EtiageStatus;
}

// Synthese a l'echelle du bassin.
export interface BasinSnapshot {
  totalCapacityHm3: number;
  totalVolumeHm3: number;
  fillRatio: number;
  totalInflow: number; // somme des QE
  totalRelease: number; // somme des QL
  status: EtiageStatus;
  reservoirs: ReservoirSnapshot[];
}
