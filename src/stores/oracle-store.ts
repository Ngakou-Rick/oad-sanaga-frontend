import { create } from "zustand";
import type { ForecastModel } from "@/types/forecast";
import type { OracleRegime } from "@/types/prescription";

interface OracleState {
  regime: OracleRegime;
  model: ForecastModel;
  historicalOverlay: boolean;
  setRegime: (regime: OracleRegime) => void;
  setModel: (model: ForecastModel) => void;
  toggleHistoricalOverlay: () => void;
}

export const useOracleStore = create<OracleState>((set) => ({
  regime: "average",
  model: "sarimax",
  historicalOverlay: true,
  setRegime: (regime) => set({ regime }),
  setModel: (model) => set({ model }),
  toggleHistoricalOverlay: () =>
    set((s) => ({ historicalOverlay: !s.historicalOverlay })),
}));
