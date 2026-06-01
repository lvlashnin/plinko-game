import { create } from "zustand";

interface StatusState {
  inFlightMutations: number;
  lastErrorMessage: string | null;
  incrementInFlight: () => void;
  decrementInFlight: () => void;
  setError: (message: string | null) => void;
  clearError: () => void;
}

export const useStatusStore = create<StatusState>((set) => ({
  inFlightMutations: 0,
  lastErrorMessage: null,
  incrementInFlight: () => set((s) => ({ inFlightMutations: s.inFlightMutations + 1 })),
  decrementInFlight: () => set((s) => ({ inFlightMutations: Math.max(0, s.inFlightMutations - 1) })),
  setError: (lastErrorMessage) => set({ lastErrorMessage }),
  clearError: () => set({ lastErrorMessage: null }),
}));
