"use client";

import { useEffect } from "react";
import { useGameStore, GameConfig } from "@/lib/store/useGameStore";
import { apiClient } from "@/lib/api";
import { USER_ME_ENDPOINT, GAME_CONFIG_ENDPOINT } from "@/lib/constants";

export function useGameBoard() {
  const balance = useGameStore((state) => state.balance);
  const rows = useGameStore((state) => state.rows);
  const risk = useGameStore((state) => state.risk);
  const recentMultipliers = useGameStore((state) => state.recentMultipliers);
  const setBalance = useGameStore((state) => state.setBalance);
  const setConfig = useGameStore((state) => state.setConfig);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const data = await apiClient<{ balance: string }>(USER_ME_ENDPOINT);
        if (data && data.balance) {
          setBalance(data.balance);
        }
      } catch {
        return;
      }
    };
    fetchUserProfile();
  }, [setBalance]);

  useEffect(() => {
    const fetchGameConfig = async () => {
      try {
        const data = await apiClient<GameConfig>(GAME_CONFIG_ENDPOINT);
        if (data) {
          setConfig(data);
        }
      } catch {
        return;
      }
    };
    fetchGameConfig();
  }, [setConfig]);

  const getHistoryChipStyle = (val: number): string => {
    if (val >= 10) {
      return "bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/25";
    }
    if (val >= 2) {
      return "bg-[#f97316]/15 text-[#f97316] border-[#f97316]/25";
    }
    if (val >= 1) {
      return "bg-[#eab308]/15 text-[#eab308] border-[#eab308]/25";
    }
    return "bg-[#22c55e]/15 text-[#22c55e] border-[#22c55e]/25";
  };

  return {
    balance,
    rows,
    risk,
    recentMultipliers,
    getHistoryChipStyle,
  };
}
