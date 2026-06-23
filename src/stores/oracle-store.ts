import { create } from "zustand";
import type { ForecastHorizon } from "@/types/forecast";

interface OracleState {
  horizon: ForecastHorizon;
  historicalOverlay: boolean;
  setHorizon: (horizon: ForecastHorizon) => void;
  toggleHistoricalOverlay: () => void;
}

export const useOracleStore = create<OracleState>((set) => ({
  horizon: "monthly",
  historicalOverlay: true,
  setHorizon: (horizon) => set({ horizon }),
  toggleHistoricalOverlay: () =>
    set((s) => ({ historicalOverlay: !s.historicalOverlay })),
}));
