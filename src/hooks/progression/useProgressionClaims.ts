"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { DAILY_CLAIM_ENDPOINT, MISSION_CLAIM_ENDPOINT } from "@/lib/constants";
import { PROGRESSION_KEY, USER_ME_KEY } from "@/lib/constants/query-keys";
import type { ClaimResponse } from "@/types/progression";

const POST_METHOD = "POST";

export const useProgressionClaims = () => {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: PROGRESSION_KEY });
    queryClient.invalidateQueries({ queryKey: USER_ME_KEY });
  };

  const dailyMutation = useMutation({
    mutationFn: () =>
      apiClient<ClaimResponse>(DAILY_CLAIM_ENDPOINT, { method: POST_METHOD }),
    onSuccess: invalidate,
  });

  const missionMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient<ClaimResponse>(MISSION_CLAIM_ENDPOINT(id), { method: POST_METHOD }),
    onSuccess: invalidate,
  });

  return {
    claimDaily: dailyMutation.mutate,
    claimMission: missionMutation.mutate,
    isClaiming: dailyMutation.isPending || missionMutation.isPending,
  };
};
