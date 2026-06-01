"use client";

import React, { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useGameStore } from "@/lib/store/useGameStore";
import type { GameMode, RiskLevel } from "@/types/game";
import { formatCredits, parseCredits } from "@/lib/utils";
import {
  AUTO_BET_INTERVAL_MS,
  ERROR_MESSAGES,
  BET_ADJUST_HALF,
  BET_ADJUST_DOUBLE,
  BET_ADJUST_MAX,
} from "@/lib/constants";
import { USER_ME_KEY } from "@/lib/constants/query-keys";
import { useBalanceQuery } from "./useBalanceQuery";
import { useGameConfigQuery } from "./useGameConfigQuery";
import { useBetValidation } from "./useBetValidation";
import { usePlaceBetMutation } from "./usePlaceBetMutation";

type BalanceData = { balance: string };

export type BetPanelController = ReturnType<typeof useBetPanel>;

export const useBetPanel = () => {
  const mode = useGameStore((state) => state.mode);
  const betAmount = useGameStore((state) => state.betAmount);
  const risk = useGameStore((state) => state.risk);
  const rows = useGameStore((state) => state.rows);
  const autoBetsCount = useGameStore((state) => state.autoBetsCount);
  const stopOnProfit = useGameStore((state) => state.stopOnProfit);
  const stopOnLoss = useGameStore((state) => state.stopOnLoss);
  const isPlaying = useGameStore((state) => state.isPlaying);

  const setMode = useGameStore((state) => state.setMode);
  const setBetAmount = useGameStore((state) => state.setBetAmount);
  const setRisk = useGameStore((state) => state.setRisk);
  const setRows = useGameStore((state) => state.setRows);
  const setAutoBetsCount = useGameStore((state) => state.setAutoBetsCount);
  const setStopOnProfit = useGameStore((state) => state.setStopOnProfit);
  const setStopOnLoss = useGameStore((state) => state.setStopOnLoss);
  const setIsPlaying = useGameStore((state) => state.setIsPlaying);

  const queryClient = useQueryClient();
  const { balance } = useBalanceQuery();
  const { config } = useGameConfigQuery();
  const placeBet = usePlaceBetMutation();

  const isPending = placeBet.isPending;
  // Interim animation flag: while a bet request is in flight the panel is busy.
  // Promt 5 will source real animation state from the canvas (balls left the store).
  const isAnimating = isPending;
  const validationError = useBetValidation(betAmount, balance);

  const [localAutoCount, setLocalAutoCount] = useState<number>(autoBetsCount);
  const autoBetsLeftRef = useRef<number>(0);
  const initialBalanceRef = useRef<bigint>(0n);
  const isAutoBettingRef = useRef<boolean>(false);

  const isManualDisabled = isPlaying || isAnimating;

  useEffect(() => {
    setLocalAutoCount(autoBetsCount);
  }, [autoBetsCount]);

  const readBalance = (): string =>
    queryClient.getQueryData<BalanceData>(USER_ME_KEY)?.balance ?? balance;

  const handleBetAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "" || /^\d*\.?\d*$/.test(val)) {
      setBetAmount(val);
    }
  };

  const adjustBetAmount = (multiplier: number) => {
    const currentUnits = parseCredits(betAmount);
    const toBetString = (units: bigint) => formatCredits(units.toString()).replace(/,/g, "");
    if (multiplier === BET_ADJUST_HALF) {
      setBetAmount(toBetString(currentUnits / 2n));
    } else if (multiplier === BET_ADJUST_DOUBLE) {
      setBetAmount(toBetString(currentUnits * 2n));
    } else if (multiplier === BET_ADJUST_MAX) {
      setBetAmount(toBetString(BigInt(readBalance())));
    }
  };

  const handleModeChange = (newMode: GameMode) => {
    if (isPlaying || isAnimating) return;
    setMode(newMode);
  };

  const handleRiskChange = (newRisk: RiskLevel) => {
    if (isPlaying || isAnimating) return;
    setRisk(newRisk);
  };

  const handleRowsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isPlaying || isAnimating) return;
    setRows(parseInt(e.target.value, 10));
  };

  const handleAutoBetsCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 0) {
      setAutoBetsCount(val);
      setLocalAutoCount(val);
    } else if (e.target.value === "") {
      setAutoBetsCount(0);
      setLocalAutoCount(0);
    }
  };

  const handleStopValueChange = (type: "profit" | "loss", e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "" || /^\d*\.?\d*$/.test(val)) {
      if (type === "profit") {
        setStopOnProfit(val);
      } else {
        setStopOnLoss(val);
      }
    }
  };

  const submit = async (): Promise<boolean> => {
    const betAmountBigInt = parseCredits(betAmount);
    const currentBalance = readBalance();

    if (config) {
      const minBetBigInt = BigInt(config.minBet);
      const maxBetBigInt = BigInt(config.maxBet);
      if (betAmountBigInt < minBetBigInt || betAmountBigInt > maxBetBigInt) {
        alert(`${ERROR_MESSAGES.INVALID_BET_LIMITS} (${formatCredits(config.minBet)} - ${formatCredits(config.maxBet)} credits)`);
        return false;
      }
    }

    const error = useBetValidation(betAmount, currentBalance);
    if (error) {
      alert(error);
      return false;
    }

    try {
      await placeBet.mutateAsync({ amount: betAmountBigInt.toString(), rows, risk });
      return true;
    } catch (err) {
      alert((err as Error)?.message || ERROR_MESSAGES.FAILED_PLACE_BET);
      return false;
    }
  };

  const handleAction = async () => {
    if (isPlaying) {
      if (mode === "auto") {
        setIsPlaying(false);
        isAutoBettingRef.current = false;
      }
      return;
    }

    if (mode === "manual") {
      setIsPlaying(true);
      const success = await submit();
      if (!success) {
        setIsPlaying(false);
      }
    } else {
      autoBetsLeftRef.current = autoBetsCount;
      initialBalanceRef.current = BigInt(readBalance());
      setIsPlaying(true);
      isAutoBettingRef.current = true;
    }
  };

  useEffect(() => {
    if (mode === "manual" && isPlaying && !isAnimating) {
      setIsPlaying(false);
    }
  }, [isPlaying, mode, isAnimating, setIsPlaying]);

  useEffect(() => {
    let timerId: NodeJS.Timeout | null = null;

    const runAutoBetCycle = async () => {
      if (!isAutoBettingRef.current) return;

      const currentBalanceBigInt = BigInt(readBalance());
      const stopOnProfitBigInt = parseCredits(stopOnProfit);
      const stopOnLossBigInt = parseCredits(stopOnLoss);

      if (currentBalanceBigInt > initialBalanceRef.current) {
        const profit = currentBalanceBigInt - initialBalanceRef.current;
        if (stopOnProfitBigInt > 0n && profit >= stopOnProfitBigInt) {
          setIsPlaying(false);
          isAutoBettingRef.current = false;
          return;
        }
      } else if (currentBalanceBigInt < initialBalanceRef.current) {
        const loss = initialBalanceRef.current - currentBalanceBigInt;
        if (stopOnLossBigInt > 0n && loss >= stopOnLossBigInt) {
          setIsPlaying(false);
          isAutoBettingRef.current = false;
          return;
        }
      }

      if (autoBetsCount > 0 && autoBetsLeftRef.current <= 0) {
        setIsPlaying(false);
        isAutoBettingRef.current = false;
        return;
      }

      const success = await submit();
      if (!success) {
        setIsPlaying(false);
        isAutoBettingRef.current = false;
        return;
      }

      if (autoBetsCount > 0) {
        autoBetsLeftRef.current -= 1;
        setLocalAutoCount(autoBetsLeftRef.current);
      }

      if (isAutoBettingRef.current) {
        timerId = setTimeout(runAutoBetCycle, AUTO_BET_INTERVAL_MS);
      }
    };

    if (isPlaying && mode === "auto") {
      isAutoBettingRef.current = true;
      runAutoBetCycle();
    } else {
      isAutoBettingRef.current = false;
    }

    return () => {
      if (timerId) clearTimeout(timerId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, mode, rows, risk, betAmount, stopOnProfit, stopOnLoss, autoBetsCount]);

  return {
    mode,
    betAmount,
    risk,
    rows,
    autoBetsCount,
    isPlaying,
    isAnimating,
    localAutoCount,
    isManualDisabled,
    handleBetAmountChange,
    adjustBetAmount,
    handleModeChange,
    handleRiskChange,
    handleRowsChange,
    handleAutoBetsCountChange,
    handleStopValueChange,
    handleAction,
    stopOnProfit,
    stopOnLoss,
    submit,
    isPending,
    validationError,
  };
};
