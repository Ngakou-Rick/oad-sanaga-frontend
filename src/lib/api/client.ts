// Client d'acces aux donnees.
//
// Si NEXT_PUBLIC_API_BASE_URL est defini, les fetchers reels doivent appeler
// la Couche d'Inference (`${API_BASE_URL}/...`). En son absence, des donnees
// mock deterministes sont servies afin de developper le Frontend hors-ligne.

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
export const USE_MOCK = API_BASE_URL.length === 0;

/** Simule une latence reseau pour les donnees mock. */
export async function withLatency<T>(value: T, ms = 350): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, ms));
  return value;
}

/** Constante de conversion : 1 (m3/s) maintenu pendant 1 mois ~= 2.628 hm3. */
export const HM3_PER_M3S_MONTH = 2.628;

// ---------------------------------------------------------------------------
// Contraintes d'exploitation (bassin de la Sanaga).
// ---------------------------------------------------------------------------

/** Debit reserve / ecologique minimal a relacher (m3/s) - contrainte dure. */
export const ECO_MIN_FLOW_M3S = 40;

/** Seuil d'alerte crue a Edea (m3/s) au-dela duquel le risque aval est notifie. */
export const FLOOD_THRESHOLD_EDEA_M3S = 900;

/** Horizon de la projection du simulateur (heures) - couvre les delais d'acheminement. */
export const SIM_HORIZON_H = 168; // 7 jours

/** Pas de discretisation de la projection (heures). */
export const SIM_STEP_H = 6;
