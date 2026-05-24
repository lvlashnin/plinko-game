"use client";

import React from "react";
import { CirclePlus, Settings, Loader2 } from "lucide-react";
import { formatCredits } from "@/lib/utils";
import { useBetPanel } from "@/hooks/useBetPanel";
import {
  UI_STRINGS,
  MIN_ROWS,
  MAX_ROWS,
  BET_ADJUST_HALF,
  BET_ADJUST_DOUBLE,
  BET_ADJUST_MAX,
  RISK_LEVELS,
} from "@/lib/constants";
import { useGameStore } from "@/lib/store/useGameStore";

// Memoize lucide icons to avoid re-creation/re-rendering on parent render
const MemoizedCirclePlus = React.memo(CirclePlus);
const MemoizedSettings = React.memo(Settings);
const MemoizedLoader2 = React.memo(Loader2);

// Standalone component subscribing to balance to isolate its high-frequency updates
const BetPanelBalance: React.FC = () => {
  const balance = useGameStore((state) => state.balance);
  const isBalanceLoaded = useGameStore((state) => state.isBalanceLoaded);

  return (
    <div className="flex items-center gap-1.5 text-[#f9fafb] min-w-[70px] justify-end h-5">
      {isBalanceLoaded ? (
        <>
          <span className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981]" />
          <span className="font-semibold text-xs text-gray-300">
            {formatCredits(balance)}
          </span>
        </>
      ) : (
        <MemoizedLoader2 className="h-3.5 w-3.5 animate-spin text-[#10b981]" />
      )}
    </div>
  );
};

export const BetPanel: React.FC = () => {
  const setIsSettingsOpen = useGameStore((state) => state.setIsSettingsOpen);
  const autoBetsCount = useGameStore((state) => state.autoBetsCount);
  const {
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
  } = useBetPanel();

  const getActionButtonText = (): string => {
    if (isPlaying && mode === "auto") {
      return autoBetsCount > 0 ? `Stop (${localAutoCount}/${autoBetsCount})` : "Stop Auto";
    }
    if (mode === "auto") return UI_STRINGS.START_AUTO;
    if (mode === "manual" && (isPlaying || isAnimating)) return UI_STRINGS.PLAYING;
    return UI_STRINGS.BET;
  };

  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#111928] border-r border-[#1f2a37] p-5 text-white select-none">
      <div className="flex flex-col gap-5">
        <div className="flex w-full rounded-full bg-[#1f2a37]/80 p-1">
          <button
            onClick={() => handleModeChange("manual")}
            disabled={isPlaying || isAnimating}
            className={`flex-1 rounded-full py-2.5 text-center text-sm font-semibold transition-all duration-200 ${
              mode === "manual"
                ? "bg-[#2d3748] text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            } disabled:opacity-50`}
          >
            {UI_STRINGS.MANUAL}
          </button>
          <button
            onClick={() => handleModeChange("auto")}
            disabled={isPlaying || isAnimating}
            className={`flex-1 rounded-full py-2.5 text-center text-sm font-semibold transition-all duration-200 ${
              mode === "auto"
                ? "bg-[#2d3748] text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            } disabled:opacity-50`}
          >
            {UI_STRINGS.AUTO}
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center text-sm font-medium">
            <span className="text-[#9ca3af]">{UI_STRINGS.BET_AMOUNT}</span>
            <BetPanelBalance />
          </div>

          <div className="relative flex items-center">
            <div className="absolute left-3.5 flex items-center pointer-events-none">
              <MemoizedCirclePlus className="h-4.5 w-4.5 text-[#10b981]" />
            </div>
            <input
              type="text"
              value={betAmount}
              onChange={handleBetAmountChange}
              disabled={isPlaying || isAnimating}
              className="w-full rounded-lg bg-[#1f2a37]/50 border border-[#374151] pl-11 pr-3 py-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent transition-all disabled:opacity-75"
            />
          </div>

          <div className="grid grid-cols-3 gap-2 mt-1">
            <button
              onClick={() => adjustBetAmount(BET_ADJUST_HALF)}
              disabled={isPlaying || isAnimating}
              className="rounded-lg bg-[#24304f]/60 hover:bg-[#24304f] border border-[#2a3c61] py-2.5 text-xs font-semibold text-[#9ca3af] hover:text-white transition-colors disabled:opacity-50"
            >
              1/2
            </button>
            <button
              onClick={() => adjustBetAmount(BET_ADJUST_DOUBLE)}
              disabled={isPlaying || isAnimating}
              className="rounded-lg bg-[#24304f]/60 hover:bg-[#24304f] border border-[#2a3c61] py-2.5 text-xs font-semibold text-[#9ca3af] hover:text-white transition-colors disabled:opacity-50"
            >
              2X
            </button>
            <button
              onClick={() => adjustBetAmount(BET_ADJUST_MAX)}
              disabled={isPlaying || isAnimating}
              className="rounded-lg bg-[#24304f]/60 hover:bg-[#24304f] border border-[#2a3c61] py-2.5 text-xs font-semibold text-[#9ca3af] hover:text-white transition-colors disabled:opacity-50"
            >
              MAX
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-[#9ca3af]">{UI_STRINGS.RISK}</span>
          <div className="grid grid-cols-3 gap-2">
            {RISK_LEVELS.map((level) => {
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
                  disabled={isPlaying || isAnimating}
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
            <span className="text-sm font-medium text-[#9ca3af]">{UI_STRINGS.ROWS}</span>
            <span className="rounded bg-[#10b981]/15 px-2.5 py-0.5 text-xs font-bold text-[#10b981]">
              {rows}
            </span>
          </div>
          <div className="relative mt-1 flex flex-col">
            <input
              type="range"
              min={MIN_ROWS}
              max={MAX_ROWS}
              value={rows}
              onChange={handleRowsChange}
              disabled={isPlaying || isAnimating}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#2d3748] accent-[#10b981] focus:outline-none disabled:opacity-50"
              style={{
                background: `linear-gradient(to right, #10b981 0%, #10b981 ${
                  ((rows - MIN_ROWS) / (MAX_ROWS - MIN_ROWS)) * 100
                }%, #2d3748 ${((rows - MIN_ROWS) / (MAX_ROWS - MIN_ROWS)) * 100}%, #2d3748 100%)`,
              }}
            />
            <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#6b7280]">
              <span>{MIN_ROWS}</span>
              <span>{MAX_ROWS}</span>
            </div>
          </div>
        </div>

        {mode === "auto" && (
          <div className="flex flex-col gap-4 border-t border-[#1f2a37] pt-4 animate-fadeIn">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium text-[#9ca3af]">{UI_STRINGS.NUMBER_OF_BETS}</span>
              <input
                type="number"
                min="0"
                value={localAutoCount === 0 ? "" : localAutoCount}
                onChange={handleAutoBetsCountChange}
                disabled={isPlaying}
                placeholder={UI_STRINGS.INFINITE_BET_PLACEHOLDER}
                className="w-full rounded-lg bg-[#1f2a37]/50 border border-[#374151] px-3.5 py-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent transition-all disabled:opacity-75"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-medium text-[#9ca3af] whitespace-nowrap">
                  {UI_STRINGS.STOP_ON_PROFIT}
                </span>
                <input
                  type="text"
                  value={stopOnProfit}
                  onChange={(e) => handleStopValueChange("profit", e)}
                  disabled={isPlaying}
                  className="w-full rounded-lg bg-[#1f2a37]/50 border border-[#374151] px-3 py-2.5 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#10b981] focus:border-transparent transition-all disabled:opacity-75"
                />
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-medium text-[#9ca3af] whitespace-nowrap">
                  {UI_STRINGS.STOP_ON_LOSS}
                </span>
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
          disabled={mode === "manual" && isManualDisabled}
          className={`w-full mt-2 rounded-[8px] py-3 text-center text-[18px] leading-[28px] font-bold text-white transition-all duration-200 cursor-pointer shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] disabled:opacity-50 disabled:cursor-not-allowed tracking-[-0.439453px] flex-none self-stretch flex-grow-0 flex items-center justify-center gap-2 ${
            isPlaying && mode === "auto"
              ? "bg-gradient-to-r from-[#FB2C36] to-[#E7000B] hover:brightness-110 active:scale-[0.98]"
              : "bg-gradient-to-r from-[#00C950] to-[#009966] hover:brightness-110 active:scale-[0.98]"
          }`}
        >
          {mode === "manual" && (isPlaying || isAnimating) && (
            <MemoizedLoader2 className="h-5 w-5 animate-spin text-white" />
          )}
          <span>{getActionButtonText()}</span>
        </button>
      </div>

      <div className="flex items-center justify-end border-t border-[#1f2a37] pt-4 mt-6 text-[#4b5563]">
        <button
          onClick={() => setIsSettingsOpen(true)}
          className="hover:text-white transition-colors cursor-pointer"
        >
          <MemoizedSettings className="h-4.5 w-4.5" />
        </button>
      </div>
    </div>
  );
};
