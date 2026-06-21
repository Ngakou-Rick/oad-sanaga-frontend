import { create } from "zustand";
import type { BarrageId } from "@/types/barrage";

interface BasinState {
  /** Reservoir mis en avant dans la topologie / drill-down. */
  selectedReservoirId: BarrageId | null;
  /** Synchronisation temps reel de la topologie (flux animes). */
  liveSync: boolean;
  setSelectedReservoir: (id: BarrageId | null) => void;
  toggleLiveSync: () => void;
}

export const useBasinStore = create<BasinState>((set) => ({
  selectedReservoirId: null,
  liveSync: true,
  setSelectedReservoir: (id) => set({ selectedReservoirId: id }),
  toggleLiveSync: () => set((s) => ({ liveSync: !s.liveSync })),
}));
