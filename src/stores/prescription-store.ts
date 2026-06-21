import { create } from "zustand";
import type { BarrageId } from "@/types/barrage";
import type { Prescription, PrescriptionStatus } from "@/types/prescription";
import { fetchPrescriptions } from "@/lib/api/prescriptions";

interface PrescriptionState {
  items: Prescription[];
  isLoading: boolean;
  load: () => Promise<void>;
  setStatus: (barrageId: BarrageId, status: PrescriptionStatus) => void;
  validate: (barrageId: BarrageId) => void;
  apply: (barrageId: BarrageId) => void;
  resetAll: () => void;
}

export const usePrescriptionStore = create<PrescriptionState>((set, get) => ({
  items: [],
  isLoading: false,
  load: async () => {
    if (get().items.length > 0 || get().isLoading) return;
    set({ isLoading: true });
    try {
      const items = await fetchPrescriptions();
      set({ items });
    } finally {
      set({ isLoading: false });
    }
  },
  setStatus: (barrageId, status) =>
    set((s) => ({
      items: s.items.map((p) =>
        p.barrageId === barrageId ? { ...p, status } : p,
      ),
    })),
  validate: (barrageId) => get().setStatus(barrageId, "validated"),
  apply: (barrageId) => get().setStatus(barrageId, "applied"),
  resetAll: () =>
    set((s) => ({
      items: s.items.map((p) => ({ ...p, status: "pending" as const })),
    })),
}));
