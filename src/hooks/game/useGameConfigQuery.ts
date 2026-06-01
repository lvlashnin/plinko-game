"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { GAME_CONFIG_ENDPOINT } from "@/lib/constants";
import { GAME_CONFIG_KEY } from "@/lib/constants/query-keys";
import type { GameConfig } from "@/types/game";

export const useGameConfigQuery = () => {
  const { data } = useQuery({
    queryKey: GAME_CONFIG_KEY,
    queryFn: () => apiClient<GameConfig>(GAME_CONFIG_ENDPOINT),
    staleTime: Infinity,
    throwOnError: true,
  });
  return { config: data ?? null };
};
