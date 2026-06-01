"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { BETS_ENDPOINT } from "@/lib/constants";
import { USER_ME_KEY, BETS_HISTORY_KEY_PREFIX, PLACE_BET_MUTATION_KEY } from "@/lib/constants/query-keys";
import type { BetPayload } from "@/types/game";
import type { BetResponse } from "@/types/bet";

type BalanceData = { balance: string };

export const usePlaceBetMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: PLACE_BET_MUTATION_KEY,
    mutationFn: (payload: BetPayload) =>
      apiClient<BetResponse>(BETS_ENDPOINT, {
        method: "POST",
        body: JSON.stringify({ ...payload, risk: payload.risk.toUpperCase() }),
      }),

    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: USER_ME_KEY });
      const previousUser = queryClient.getQueryData<BalanceData>(USER_ME_KEY);
      if (previousUser) {
        const newBalance = (BigInt(previousUser.balance) - BigInt(payload.amount)).toString();
        queryClient.setQueryData<BalanceData>(USER_ME_KEY, { ...previousUser, balance: newBalance });
      }
      return { previousUser };
    },

    onError: (_error, _payload, context) => {
      if (context?.previousUser) {
        queryClient.setQueryData(USER_ME_KEY, context.previousUser);
      }
    },

    onSuccess: (data) => {
      queryClient.setQueryData<BalanceData>(USER_ME_KEY, (previousUser) =>
        previousUser ? { ...previousUser, balance: data.balanceAfter } : previousUser,
      );
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: BETS_HISTORY_KEY_PREFIX });
    },
  });
};
