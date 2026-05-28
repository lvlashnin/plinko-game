"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { PROFILE_ME_ENDPOINT, USER_ME_ENDPOINT } from "@/lib/constants";
import { INITIAL_BALANCE } from "@/lib/constants/game";
import { PROFILE_KEY, USER_ME_KEY } from "@/lib/constants/query-keys";
import { formatMonthYear } from "@/lib/utils";
import type { ProfileResponse } from "@/types/profile";
import type { UserMeResponse } from "@/types/user";

const DEFAULT_PROFILE: ProfileResponse = {
  balance: INITIAL_BALANCE,
  progression: {
    level: 1,
    xp: 0,
    xpForCurrentLevel: 0,
    xpForNextLevel: 0,
    xpIntoCurrentLevel: 0,
    dailyStreak: 0,
  },
  id: "",
  email: "",
  nickname: "",
  avatarUrl: null,
};

export const useProfileQuery = () => {
  const { data: profile } = useQuery({
    queryKey: PROFILE_KEY,
    queryFn: () => apiClient<ProfileResponse>(PROFILE_ME_ENDPOINT),
    throwOnError: true,
  });

  const { data: account } = useQuery({
    queryKey: USER_ME_KEY,
    queryFn: () => apiClient<UserMeResponse>(USER_ME_ENDPOINT),
    throwOnError: true,
  });

  const p = profile ?? DEFAULT_PROFILE;
  const xpInto = p.progression.xpIntoCurrentLevel;
  const xpSpan = p.progression.xpForNextLevel - p.progression.xpForCurrentLevel;
  const xpRemaining = Math.max(0, xpSpan - xpInto);

  return {
    nickname: p.nickname,
    email: p.email,
    avatarUrl: p.avatarUrl,
    balance: p.balance,
    level: p.progression.level,
    xpInto,
    xpSpan,
    xpRemaining,
    dailyStreak: p.progression.dailyStreak,
    totalXp: p.progression.xp,
    memberSince: formatMonthYear(account?.createdAt),
  };
};
