import { create } from "zustand";

export type GameMode = "manual" | "auto";
export type RiskLevel = "low" | "medium" | "high";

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

  setBalance: (balance: string) => void;
  setMode: (mode: GameMode) => void;
  setBetAmount: (amount: string) => void;
  setRisk: (risk: RiskLevel) => void;
  setRows: (rows: number) => void;
  setAutoBetsCount: (count: number) => void;
  setStopOnProfit: (val: string) => void;
  setStopOnLoss: (val: string) => void;
  setIsPlaying: (isPlaying: boolean) => void;
}

export const useGameStore = create<GameState>((set) => ({
  balance: "10000000000",
  mode: "manual",
  betAmount: "1.00",
  risk: "low",
  rows: 8,
  autoBetsCount: 10,
  stopOnProfit: "0.00",
  stopOnLoss: "0.00",
  isPlaying: false,

  setBalance: (balance) => set({ balance }),
  setMode: (mode) => set({ mode }),
  setBetAmount: (betAmount) => set({ betAmount }),
  setRisk: (risk) => set({ risk }),
  setRows: (rows) => set({ rows }),
  setAutoBetsCount: (autoBetsCount) => set({ autoBetsCount }),
  setStopOnProfit: (stopOnProfit) => set({ stopOnProfit }),
  setStopOnLoss: (stopOnLoss) => set({ stopOnLoss }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
}));
