import { create } from "zustand";

// Etat de l'arret d'urgence : machine a 2 paliers.
// idle -> confirm (operateur ouvre la confirmation) -> armed (rabattement
// de tous les lachers au debit ecologique + alerte + journalisation).
type EmergencyStage = "idle" | "confirm" | "armed";

interface UiState {
  commandOpen: boolean;
  emergencyStage: EmergencyStage;
  setCommandOpen: (open: boolean) => void;
  openEmergency: () => void;
  cancelEmergency: () => void;
  armEmergency: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  commandOpen: false,
  emergencyStage: "idle",
  setCommandOpen: (open) => set({ commandOpen: open }),
  openEmergency: () => set({ emergencyStage: "confirm" }),
  cancelEmergency: () => set({ emergencyStage: "idle" }),
  armEmergency: () => set({ emergencyStage: "armed" }),
}));
