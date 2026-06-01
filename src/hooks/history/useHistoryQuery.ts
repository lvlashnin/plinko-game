"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { apiClient } from "@/lib/api";
import { BETS_ENDPOINT } from "@/lib/constants";
import { HISTORY_PAGE_LIMIT } from "@/lib/constants/history";
import { BETS_HISTORY_KEY } from "@/lib/constants/query-keys";
import { getRiskString } from "@/lib/utils";
import type { BetListResponse } from "@/types/bet";

interface UseHistoryQueryProps {
  selectedRows: string;
  selectedRisk: string;
}

export const useHistoryQuery = ({ selectedRows, selectedRisk }: UseHistoryQueryProps) => {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: BETS_HISTORY_KEY({ rows: selectedRows }),
    queryFn: ({ pageParam }) => {
      let endpoint = `${BETS_ENDPOINT}?limit=${HISTORY_PAGE_LIMIT}`;
      if (pageParam) endpoint += `&cursor=${pageParam}`;
      if (selectedRows !== "all") endpoint += `&rows=${selectedRows}`;
      return apiClient<BetListResponse>(endpoint);
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.items.length === HISTORY_PAGE_LIMIT ? (lastPage.nextCursor ?? undefined) : undefined,
    throwOnError: true,
  });

  const bets = useMemo(() => {
    const all = data?.pages.flatMap((p) => p.items) ?? [];
    if (selectedRisk === "all") return all;
    return all.filter((bet) => getRiskString(bet.risk) === selectedRisk.toUpperCase());
  }, [data, selectedRisk]);

  return {
    bets,
    hasMore: hasNextPage,
    fetchMore: fetchNextPage,
    isFetchingMore: isFetchingNextPage,
  };
};
