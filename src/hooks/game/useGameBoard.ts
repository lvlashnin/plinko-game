"use client";

import { useBalanceQuery } from "./useBalanceQuery";
import { useGameConfigQuery } from "./useGameConfigQuery";

export const useGameBoard = () => {
  const { balance } = useBalanceQuery();
  const { config } = useGameConfigQuery();
  return { balance, config };
};
