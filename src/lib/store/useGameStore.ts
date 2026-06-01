import { create } from "zustand";
import type { GameMode, RiskLevel, RecentMultiplier } from "@/types/game";
import { INITIAL_BET_AMOUNT, RECENT_MULTIPLIERS_CAP } from "@/lib/constants/game";

interface GameState {
  mode: GameMode;
  betAmount: string;
  risk: RiskLevel;
  rows: number;
  autoBetsCount: number;
  stopOnProfit: string;
  stopOnLoss: string;
  isPlaying: boolean;
  recentMultipliers: RecentMultiplier[];
  soundEffectsEnabled: boolean;
  animationsEnabled: boolean;
  isSettingsOpen: boolean;
  isBetPanelOpen: boolean;

  setMode: (mode: GameMode) => void;
  setBetAmount: (amount: string) => void;
  setRisk: (risk: RiskLevel) => void;
  setRows: (rows: number) => void;
  setAutoBetsCount: (count: number) => void;
  setStopOnProfit: (val: string) => void;
  setStopOnLoss: (val: string) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  addRecentMultiplier: (multiplier: string) => void;
  setRecentMultipliers: (multipliers: RecentMultiplier[]) => void;
  setSoundEffectsEnabled: (enabled: boolean) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  setIsSettingsOpen: (isOpen: boolean) => void;
  setIsBetPanelOpen: (isOpen: boolean) => void;
  reset: () => void;
}

const INITIAL_STATE = {
  mode: "manual",
  betAmount: INITIAL_BET_AMOUNT,
  risk: "low",
  rows: 8,
  autoBetsCount: 10,
  stopOnProfit: "0.00",
  stopOnLoss: "0.00",
  isPlaying: false,
  recentMultipliers: [],
  soundEffectsEnabled: true,
  animationsEnabled: true,
  isSettingsOpen: false,
  isBetPanelOpen: false,
} satisfies Partial<GameState>;

export const useGameStore = create<GameState>((set) => ({
  ...INITIAL_STATE,

  setMode: (mode) => set({ mode }),
  setBetAmount: (betAmount) => set({ betAmount }),
  setRisk: (risk) => set({ risk }),
  setRows: (rows) => set({ rows }),
  setAutoBetsCount: (autoBetsCount) => set({ autoBetsCount }),
  setStopOnProfit: (stopOnProfit) => set({ stopOnProfit }),
  setStopOnLoss: (stopOnLoss) => set({ stopOnLoss }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  addRecentMultiplier: (multiplier) =>
    set((state) => ({
      recentMultipliers: [
        { id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`, value: multiplier },
        ...state.recentMultipliers,
      ].slice(0, RECENT_MULTIPLIERS_CAP),
    })),
  setRecentMultipliers: (recentMultipliers) => set({ recentMultipliers }),
  setSoundEffectsEnabled: (soundEffectsEnabled) => set({ soundEffectsEnabled }),
  setAnimationsEnabled: (animationsEnabled) => set({ animationsEnabled }),
  setIsSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
  setIsBetPanelOpen: (isBetPanelOpen) => set({ isBetPanelOpen }),
  reset: () => set(INITIAL_STATE),
}));
