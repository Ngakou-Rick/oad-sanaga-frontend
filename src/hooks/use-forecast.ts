"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchForecast } from "@/lib/api/forecast";
import type { ForecastModel } from "@/types/forecast";
import type { OracleRegime } from "@/types/prescription";

/** Prevision de debit entrant (P10-P90) pour un reservoir, un modele et un regime. */
export function useForecast(
  barrageId: string,
  model: ForecastModel,
  regime: OracleRegime = "average",
) {
  return useQuery({
    queryKey: ["forecast", barrageId, model, regime],
    queryFn: () => fetchForecast(barrageId, model, regime),
    staleTime: 5 * 60 * 1000,
  });
}
