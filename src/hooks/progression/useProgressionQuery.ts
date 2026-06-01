"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { PROGRESSION_ME_ENDPOINT } from "@/lib/constants";
import { INITIAL_BALANCE } from "@/lib/constants/game";
import { PROGRESSION_KEY } from "@/lib/constants/query-keys";
import type { ProgressionResponse } from "@/types/progression";

const DEFAULT_PROGRESSION: ProgressionResponse = {
  daily: {
    reward: { credits: INITIAL_BALANCE, xp: 0 },
    canClaim: false,
    streak: 0,
    nextClaimAt: "",
  },
  missions: { daily: [], starter: [] },
  level: 1,
  xp: 0,
  xpForCurrentLevel: 0,
  xpForNextLevel: 0,
  xpIntoCurrentLevel: 0,
};

export const useProgressionQuery = () => {
  const { data } = useQuery({
    queryKey: PROGRESSION_KEY,
    queryFn: () => apiClient<ProgressionResponse>(PROGRESSION_ME_ENDPOINT),
    throwOnError: true,
  });

  const progression = data ?? DEFAULT_PROGRESSION;
  const xpInto = progression.xpIntoCurrentLevel;
  const xpSpan = progression.xpForNextLevel - progression.xpForCurrentLevel;
  const xpRemaining = Math.max(0, xpSpan - xpInto);

  return {
    level: progression.level,
    xpInto,
    xpSpan,
    xpRemaining,
    daily: progression.daily,
    missions: progression.missions,
  };
};
