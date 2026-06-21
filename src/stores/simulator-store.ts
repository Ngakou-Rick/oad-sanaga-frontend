import { create } from "zustand";
import type { BarrageId } from "@/types/barrage";
import type {
  SimulatorOutflows,
  SimulatorResult,
  SimulatorView,
} from "@/types/simulation";
import { runBasinScenario } from "@/lib/api/simulation";

interface ComplianceFlags {
  ecoMinFlow: boolean;
  floodWarning: boolean;
}

interface SimulatorState {
  outflows: SimulatorOutflows;
  compliance: ComplianceFlags;
  view: SimulatorView;
  isRunning: boolean;
  result: SimulatorResult | null;
  setOutflow: (id: BarrageId, value: number) => void;
  setView: (view: SimulatorView) => void;
  toggleCompliance: (key: keyof ComplianceFlags) => void;
  run: () => Promise<void>;
  reset: () => void;
}

const DEFAULT_OUTFLOWS: SimulatorOutflows = {
  "lom-pangar": 450,
  mbakaou: 180,
  bamendjin: 120,
  mape: 210,
};

export const useSimulatorStore = create<SimulatorState>((set, get) => ({
  outflows: { ...DEFAULT_OUTFLOWS },
  compliance: { ecoMinFlow: true, floodWarning: false },
  view: "flow",
  isRunning: false,
  result: null,
  setOutflow: (id, value) =>
    set((s) => ({ outflows: { ...s.outflows, [id]: value } })),
  setView: (view) => set({ view }),
  toggleCompliance: (key) =>
    set((s) => ({ compliance: { ...s.compliance, [key]: !s.compliance[key] } })),
  run: async () => {
    set({ isRunning: true });
    try {
      const result = await runBasinScenario(get().outflows, get().compliance);
      set({ result });
    } finally {
      set({ isRunning: false });
    }
  },
  reset: () =>
    set({ outflows: { ...DEFAULT_OUTFLOWS }, result: null, view: "flow" }),
}));
