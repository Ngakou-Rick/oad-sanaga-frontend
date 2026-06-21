"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchReservoirSeries } from "@/lib/api/barrages";

/** Serie hydrologique mensuelle (Vol / QE / QL) d'un reservoir. */
export function useReservoirSeries(barrageId: string) {
  return useQuery({
    queryKey: ["reservoir-series", barrageId],
    queryFn: () => fetchReservoirSeries(barrageId),
    staleTime: 5 * 60 * 1000,
  });
}
