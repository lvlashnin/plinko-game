import { create } from "zustand";

export type GameMode = "manual" | "auto";
export type RiskLevel = "low" | "medium" | "high";

export interface GameConfig {
  rows: number[];
  risks: string[];
  minBet: string;
  maxBet: string;
  payoutTables: Record<string, Record<string, number[]>>;
}

export interface RecentMultiplier {
  id: string;
  value: string;
}

export interface PlinkoBall {
  id: string;
  path: string;
  bucketIndex: number;
  multiplier: string;
  payout: string;
  balanceAfter: string;
}

interface GameState {
  balance: string;
  mode: GameMode;
  betAmount: string;
  risk: RiskLevel;
  rows: number;
  autoBetsCount: number;
  stopOnProfit: string;
  stopOnLoss: string;
  isPlaying: boolean;
  balls: PlinkoBall[];
  recentMultipliers: RecentMultiplier[];
  config: GameConfig | null;
  soundEffectsEnabled: boolean;
  animationsEnabled: boolean;
  isSettingsOpen: boolean;

  isBalanceLoaded: boolean;

  setBalance: (balance: string) => void;
  setMode: (mode: GameMode) => void;
  setBetAmount: (amount: string) => void;
  setRisk: (risk: RiskLevel) => void;
  setRows: (rows: number) => void;
  setAutoBetsCount: (count: number) => void;
  setStopOnProfit: (val: string) => void;
  setStopOnLoss: (val: string) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  addBall: (ball: PlinkoBall) => void;
  removeBall: (id: string) => void;
  addRecentMultiplier: (multiplier: string) => void;
  setRecentMultipliers: (multipliers: RecentMultiplier[]) => void;
  setConfig: (config: GameConfig | null) => void;
  setSoundEffectsEnabled: (enabled: boolean) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  setIsSettingsOpen: (isOpen: boolean) => void;
}

export const useGameStore = create<GameState>((set) => ({
  balance: "10000000000",
  isBalanceLoaded: false,
  mode: "manual",
  betAmount: "1.00",
  risk: "low",
  rows: 8,
  autoBetsCount: 10,
  stopOnProfit: "0.00",
  stopOnLoss: "0.00",
  isPlaying: false,
  balls: [],
  recentMultipliers: [],
  config: null,
  soundEffectsEnabled: true,
  animationsEnabled: true,
  isSettingsOpen: false,

  setBalance: (balance) => set({ balance, isBalanceLoaded: true }),
  setMode: (mode) => set({ mode }),
  setBetAmount: (betAmount) => set({ betAmount }),
  setRisk: (risk) => set({ risk }),
  setRows: (rows) => set({ rows }),
  setAutoBetsCount: (autoBetsCount) => set({ autoBetsCount }),
  setStopOnProfit: (stopOnProfit) => set({ stopOnProfit }),
  setStopOnLoss: (stopOnLoss) => set({ stopOnLoss }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  addBall: (ball) => set((state) => ({ balls: [...state.balls, ball] })),
  removeBall: (id) => set((state) => ({ balls: state.balls.filter((b) => b.id !== id) })),
  addRecentMultiplier: (multiplier) =>
    set((state) => ({
      recentMultipliers: [
        { id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`, value: multiplier },
        ...state.recentMultipliers,
      ].slice(0, 10),
    })),
  setRecentMultipliers: (recentMultipliers) => set({ recentMultipliers }),
  setConfig: (config) => set({ config }),
  setSoundEffectsEnabled: (soundEffectsEnabled) => set({ soundEffectsEnabled }),
  setAnimationsEnabled: (animationsEnabled) => set({ animationsEnabled }),
  setIsSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
}));
