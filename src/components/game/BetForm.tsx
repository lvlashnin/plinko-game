"use client";

import React from "react";
import { CirclePlus } from "lucide-react";
import { formatCredits } from "@/lib/utils";
import { useBalanceQuery } from "@/hooks/game/useBalanceQuery";
import type { BetPanelController } from "@/hooks/game/useBetPanel";
import {
  UI_STRINGS,
  MIN_ROWS,
  MAX_ROWS,
  BET_ADJUST_HALF,
  BET_ADJUST_DOUBLE,
  BET_ADJUST_MAX,
  RISK_LEVELS,
} from "@/lib/constants";
import { RISK_ACTIVE_STYLES } from "@/lib/constants/bet-panel";
import { BetModeToggle } from "./BetModeToggle";

const MemoizedCirclePlus = React.memo(CirclePlus);

// Standalone component reading balance from TanStack Query to isolate its updates
const BetFormBalance: React.FC = () => {
  const { balance } = useBalanceQuery();

  return (
    <div className="flex items-center gap-1.5 text-[#f9fafb] min-w-[70px] justify-end h-5">
      <span className="w-2 h-2 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981]" />
      <span className="font-semibold text-xs text-gray-300">{formatCredits(balance)}</span>
    </div>
  );
};

interface BetFormProps {
  controller: BetPanelController;
  // Hidden when the Manual/Auto toggle is rendered elsewhere (e.g. the mobile modal header)
  showModeToggle?: boolean;
}

export const BetForm: React.FC<BetFormProps> = ({ controller, showModeToggle = true }) => {
  const {
    mode,
    betAmount,
    risk,
    rows,
    isPlaying,
    isAnimating,
    localAutoCount,
    handleBetAmountChange,
    adjustBetAmount,
    handleModeChange,
    handleRiskChange,
    handleRowsChange,
    handleAutoBetsCountChange,
    handleStopValueChange,
    stopOnProfit,
    stopOnLoss,
  } = controller;

  return (
    <div className="flex flex-col gap-5">
      {showModeToggle && (
        <BetModeToggle
          mode={mode}
          disabled={isPlaying || isAnimating}
          onModeChange={handleModeChange}
        />
      )}

      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-center text-sm font-medium">
          <span className="text-[#9ca3af]">{UI_STRINGS.BET_AMOUNT}</span>
          <BetFormBalance />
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
            const activeStyles = RISK_ACTIVE_STYLES[level];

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
    </div>
  );
};
