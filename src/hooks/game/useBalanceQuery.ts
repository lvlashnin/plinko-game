"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { USER_ME_ENDPOINT } from "@/lib/constants";
import { INITIAL_BALANCE } from "@/lib/constants/game";
import { USER_ME_KEY } from "@/lib/constants/query-keys";

export const useBalanceQuery = () => {
  const { data } = useQuery({
    queryKey: USER_ME_KEY,
    queryFn: () => apiClient<{ balance: string }>(USER_ME_ENDPOINT),
    throwOnError: true,
  });
  return { balance: data?.balance ?? INITIAL_BALANCE };
};
