"use client";

import { useEffect } from "react";
import { useGameStore, GameConfig } from "@/lib/store/useGameStore";
import { apiClient } from "@/lib/api";
import { USER_ME_ENDPOINT, GAME_CONFIG_ENDPOINT } from "@/lib/constants";

export const useGameBoard = () => {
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
}
