"use client";

import React from "react";
import { CirclePlus, Settings, Maximize2 } from "lucide-react";
import { useGameStore, GameMode, RiskLevel } from "@/lib/store/useGameStore";
import { formatCredits } from "@/lib/utils";

export const BetPanel: React.FC = () => {
  const balance = useGameStore((state) => state.balance);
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

  const handleBetAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "" || /^\d*\.?\d*$/.test(val)) {
      setBetAmount(val);
    }
  };

  const adjustBetAmount = (multiplier: number) => {
    const parsed = parseFloat(betAmount) || 0;
    if (multiplier === 0.5) {
      setBetAmount((parsed * 0.5).toFixed(2));
    } else if (multiplier === 2) {
      setBetAmount((parsed * 2).toFixed(2));
    } else if (multiplier === -1) {
      const totalBalanceCredits = parseFloat(formatCredits(balance).replace(/,/g, "")) || 0;
      setBetAmount(totalBalanceCredits.toFixed(2));
    }
  };

  const handleModeChange = (newMode: GameMode) => {
    if (isPlaying) return;
    setMode(newMode);
  };

  const handleRiskChange = (newRisk: RiskLevel) => {
    if (isPlaying) return;
    setRisk(newRisk);
  };

  const handleRowsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isPlaying) return;
    setRows(parseInt(e.target.value, 10));
  };

  const handleAutoBetsCountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val >= 0) {
      setAutoBetsCount(val);
    } else if (e.target.value === "") {
      setAutoBetsCount(0);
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

  const handleAction = () => {
    if (isPlaying) {
      if (mode === "auto") {
        setIsPlaying(false);
      }
      return;
    }

    const parsedBet = parseFloat(betAmount) || 0;
    const balanceCredits = parseFloat(formatCredits(balance).replace(/,/g, "")) || 0;

    if (parsedBet <= 0) {
      alert("Bet amount must be greater than 0");
      return;
    }

    if (parsedBet > balanceCredits) {
      alert("Insufficient balance");
      return;
    }

    if (mode === "manual") {
      setIsPlaying(true);
      setTimeout(() => {
        setIsPlaying(false);
      }, 1500);
    } else {
      setIsPlaying(true);
    }
  };

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#111928] border-r border-[#1f2a37] p-5 text-white select-none">
      <div className="flex flex-col gap-5">
        
        <div className="flex w-full rounded-full bg-[#1f2a37]/80 p-1">
          <button
            onClick={() => handleModeChange("manual")}
            disabled={isPlaying}
            className={`flex-1 rounded-full py-2.5 text-center text-sm font-semibold transition-all duration-200 ${
              mode === "manual"
                ? "bg-[#2d3748] text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            } disabled:opacity-50`}
          >
            Manual
          </button>
          <button
            onClick={() => handleModeChange("auto")}
            disabled={isPlaying}
            className={`flex-1 rounded-full py-2.5 text-center text-sm font-semibold transition-all duration-200 ${
              mode === "auto"
                ? "bg-[#2d3748] text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            } disabled:opacity-50`}
          >
            Auto
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-sm font-medium">
            <span className="text-[#9ca3af]">Bet Amount</span>
            <div className="flex items-center gap-1.5 text-[#f9fafb]">
              <span className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981]" />
              <span className="font-semibold text-xs text-gray-300">
                {formatCredits(balance)}
              </span>
            </div>
          </div>

          <div className="relative flex items-center">
            <div className="absolute left-3.5 flex items-center pointer-events-none">
              <CirclePlus className="h-4.5 w-4.5 text-[#10b981]" />
            </div>
            <input
              type="text"
              value={betAmount}
              onChange={handleBetAmountChange}
              disabled={isPlaying}
              className="w-full rounded-lg bg-[#1f2a37]/50 border border-[#374151] pl-11 pr-3 py-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent transition-all disabled:opacity-75"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 mt-1">
            <button
              onClick={() => adjustBetAmount(0.5)}
              disabled={isPlaying}
              className="rounded-lg bg-[#24304f]/60 hover:bg-[#24304f] border border-[#2a3c61] py-2.5 text-xs font-semibold text-[#9ca3af] hover:text-white transition-colors disabled:opacity-50"
            >
              1/2
            </button>
            <button
              onClick={() => adjustBetAmount(2)}
              disabled={isPlaying}
              className="rounded-lg bg-[#24304f]/60 hover:bg-[#24304f] border border-[#2a3c61] py-2.5 text-xs font-semibold text-[#9ca3af] hover:text-white transition-colors disabled:opacity-50"
            >
              2X
            </button>
            <button
              onClick={() => adjustBetAmount(-1)}
              disabled={isPlaying}
              className="rounded-lg bg-[#24304f]/60 hover:bg-[#24304f] border border-[#2a3c61] py-2.5 text-xs font-semibold text-[#9ca3af] hover:text-white transition-colors disabled:opacity-50"
            >
              MAX
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-[#9ca3af]">Risk</span>
          <div className="grid grid-cols-3 gap-2">
            {(["low", "medium", "high"] as RiskLevel[]).map((level) => {
              const isActive = risk === level;
              const activeStyles =
                level === "low"
                  ? "border-[#10b981] text-[#10b981] bg-[#10b981]/5 shadow-[0_0_12px_rgba(16,185,129,0.1)]"
                  : level === "medium"
                  ? "border-[#eab308] text-[#eab308] bg-[#eab308]/5 shadow-[0_0_12px_rgba(234,179,8,0.1)]"
                  : "border-[#ef4444] text-[#ef4444] bg-[#ef4444]/5 shadow-[0_0_12px_rgba(239,68,68,0.1)]";

              return (
                <button
                  key={level}
                  onClick={() => handleRiskChange(level)}
                  disabled={isPlaying}
                  className={`rounded-lg border py-3 text-xs font-bold uppercase transition-all duration-200 ${
                    isActive
                      ? `border-2 ${activeStyles}`
                      : "border-[#374151] bg-[#1f2a37]/30 text-gray-400 hover:text-white hover:border-[#4b5563]"
                  } disabled:opacity-50`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-[#9ca3af]">Rows</span>
            <span className="rounded bg-[#10b981]/15 px-2.5 py-0.5 text-xs font-bold text-[#10b981]">
              {rows}
            </span>
          </div>
          <div className="relative mt-1 flex flex-col">
            <input
              type="range"
              min="8"
              max="16"
              value={rows}
              onChange={handleRowsChange}
              disabled={isPlaying}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#2d3748] accent-[#10b981] focus:outline-none disabled:opacity-50"
              style={{
                background: `linear-gradient(to right, #10b981 0%, #10b981 ${
                  ((rows - 8) / 8) * 100
                }%, #2d3748 ${((rows - 8) / 8) * 100}%, #2d3748 100%)`,
              }}
            />
            <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#6b7280]">
              <span>8</span>
              <span>16</span>
            </div>
          </div>
        </div>

        {mode === "auto" && (
          <div className="flex flex-col gap-4 border-t border-[#1f2a37] pt-4 animate-fadeIn">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-[#9ca3af]">Number of Bets</span>
              <input
                type="number"
                min="0"
                value={autoBetsCount === 0 ? "" : autoBetsCount}
                onChange={handleAutoBetsCountChange}
                disabled={isPlaying}
                placeholder="Infinite (0)"
                className="w-full rounded-lg bg-[#1f2a37]/50 border border-[#374151] px-3.5 py-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent transition-all disabled:opacity-75"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-medium text-[#9ca3af] whitespace-nowrap">Stop on Profit</span>
                <input
                  type="text"
                  value={stopOnProfit}
                  onChange={(e) => handleStopValueChange("profit", e)}
                  disabled={isPlaying}
                  className="w-full rounded-lg bg-[#1f2a37]/50 border border-[#374151] px-3 py-2.5 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent transition-all disabled:opacity-75"
                />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-medium text-[#9ca3af] whitespace-nowrap">Stop on Loss</span>
                <input
                  type="text"
                  value={stopOnLoss}
                  onChange={(e) => handleStopValueChange("loss", e)}
                  disabled={isPlaying}
                  className="w-full rounded-lg bg-[#1f2a37]/50 border border-[#374151] px-3 py-2.5 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent transition-all disabled:opacity-75"
                />
              </div>
            </div>
          </div>
        )}

        <button
          onClick={handleAction}
          className={`w-full mt-2 rounded-xl py-3.5 text-center text-sm font-bold text-[#090d16] bg-[#10b981] hover:bg-[#059669] active:scale-[0.98] transition-all duration-200 cursor-pointer shadow-[0_4px_18px_rgba(16,185,129,0.25)] hover:shadow-[0_6px_22px_rgba(16,185,129,0.35)]`}
        >
          {isPlaying && mode === "auto" ? "Stop Auto" : mode === "auto" ? "Start Auto" : "Bet"}
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-[#1f2a37] pt-4 mt-6 text-[#4b5563]">
        <button className="hover:text-white transition-colors cursor-pointer">
          <Maximize2 className="h-4.5 w-4.5" />
        </button>
        <button className="hover:text-white transition-colors cursor-pointer">
          <Settings className="h-4.5 w-4.5" />
        </button>
      </div>
    </div>
  );
};
