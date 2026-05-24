"use client";

import React, { useEffect, useRef, useState } from "react";
import { useGameStore, GameMode, RiskLevel, PlinkoBall } from "@/lib/store/useGameStore";
import { formatCredits, parseCredits } from "@/lib/utils";
import { apiClient } from "@/lib/api";
import {
  AUTO_BET_INTERVAL_MS,
  ROUND_DECIMALS,
  BETS_ENDPOINT,
  ERROR_MESSAGES,
} from "@/lib/constants";

export const useBetPanel = () => {
  const mode = useGameStore((state) => state.mode);
  const betAmount = useGameStore((state) => state.betAmount);
  const risk = useGameStore((state) => state.risk);
  const rows = useGameStore((state) => state.rows);
  const autoBetsCount = useGameStore((state) => state.autoBetsCount);
  const stopOnProfit = useGameStore((state) => state.stopOnProfit);
  const stopOnLoss = useGameStore((state) => state.stopOnLoss);
  const isPlaying = useGameStore((state) => state.isPlaying);
  const isAnimating = useGameStore((state) => state.balls.length > 0);
  const config = useGameStore((state) => state.config);

  const setMode = useGameStore((state) => state.setMode);
  const setBetAmount = useGameStore((state) => state.setBetAmount);
  const setRisk = useGameStore((state) => state.setRisk);
  const setRows = useGameStore((state) => state.setRows);
  const setAutoBetsCount = useGameStore((state) => state.setAutoBetsCount);
  const setStopOnProfit = useGameStore((state) => state.setStopOnProfit);
  const setStopOnLoss = useGameStore((state) => state.setStopOnLoss);
  const setIsPlaying = useGameStore((state) => state.setIsPlaying);
  const addBall = useGameStore((state) => state.addBall);
  const setBalance = useGameStore((state) => state.setBalance);

  const [localAutoCount, setLocalAutoCount] = useState<number>(autoBetsCount);
  const autoBetsLeftRef = useRef<number>(0);
  const initialBalanceRef = useRef<bigint>(0n);
  const isAutoBettingRef = useRef<boolean>(false);

  const isManualDisabled = isPlaying || isAnimating;

  useEffect(() => {
    setLocalAutoCount(autoBetsCount);
  }, [autoBetsCount]);

  const handleBetAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "" || /^\d*\.?\d*$/.test(val)) {
      setBetAmount(val);
    }
  };

  const adjustBetAmount = (multiplier: number) => {
    const parsed = parseFloat(betAmount) || 0;
    if (multiplier === 0.5) {
      setBetAmount((parsed * 0.5).toFixed(ROUND_DECIMALS));
    } else if (multiplier === 2) {
      setBetAmount((parsed * 2).toFixed(ROUND_DECIMALS));
    } else if (multiplier === -1) {
      const currentBalance = useGameStore.getState().balance;
      const totalBalanceCredits = parseFloat(formatCredits(currentBalance).replace(/,/g, "")) || 0;
      setBetAmount(totalBalanceCredits.toFixed(ROUND_DECIMALS));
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

  const executeSingleBet = async (): Promise<boolean> => {
    const betAmountBigInt = parseCredits(betAmount);
    const currentBalance = useGameStore.getState().balance;
    const balanceBigInt = BigInt(currentBalance);

    if (config) {
      const minBetBigInt = BigInt(config.minBet);
      const maxBetBigInt = BigInt(config.maxBet);
      if (betAmountBigInt < minBetBigInt || betAmountBigInt > maxBetBigInt) {
        alert(`${ERROR_MESSAGES.INVALID_BET_LIMITS} (${formatCredits(config.minBet)} - ${formatCredits(config.maxBet)} credits)`);
        return false;
      }
    } else {
      if (betAmountBigInt <= 0n) {
        alert(ERROR_MESSAGES.INVALID_BET_AMOUNT);
        return false;
      }
    }

    if (betAmountBigInt > balanceBigInt) {
      alert(ERROR_MESSAGES.INSUFFICIENT_BALANCE);
      return false;
    }

    try {
      const temporaryBalance = balanceBigInt - betAmountBigInt;
      setBalance(temporaryBalance.toString());

      const data = await apiClient<{
        betId: string;
        path: string;
        bucketIndex: number;
        multiplier: string;
        payout: string;
        balanceAfter: string;
      }>(BETS_ENDPOINT, {
        method: "POST",
        body: JSON.stringify({
          amount: betAmountBigInt.toString(),
          rows,
          risk: risk.toUpperCase(),
        }),
      });

      if (data && data.betId) {
        addBall({
          id: data.betId,
          path: data.path,
          bucketIndex: data.bucketIndex,
          multiplier: data.multiplier,
          payout: data.payout,
          balanceAfter: data.balanceAfter,
        });
        return true;
      }
    } catch (err: any) {
      setBalance(balanceBigInt.toString());
      alert(err.message || ERROR_MESSAGES.FAILED_PLACE_BET);
      return false;
    }

    return false;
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
      const success = await executeSingleBet();
      if (!success) {
        setIsPlaying(false);
      }
    } else {
      const parsedAutoCount = autoBetsCount;
      autoBetsLeftRef.current = parsedAutoCount;
      const currentBalance = useGameStore.getState().balance;
      initialBalanceRef.current = BigInt(currentBalance);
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

      const currentBalance = useGameStore.getState().balance;
      const currentBalanceBigInt = BigInt(currentBalance);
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

      const success = await executeSingleBet();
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
  }, [isPlaying, mode, rows, risk, betAmount, stopOnProfit, stopOnLoss, autoBetsCount]);

  return {
    mode,
    betAmount,
    risk,
    rows,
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
  };
}
