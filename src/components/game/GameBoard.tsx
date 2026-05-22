"use client";

import React from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { formatCredits } from "@/lib/utils";
import { PlinkoCanvas } from "./PlinkoCanvas";
import { useGameBoard } from "@/hooks/useGameBoard";
import { UI_STRINGS } from "@/lib/constants";

export const GameBoard: React.FC = () => {
  const {
    balance,
    rows,
    risk,
    recentMultipliers,
    getHistoryChipStyle,
  } = useGameBoard();

  return (
    <div className="flex h-full w-full flex-col items-center justify-between bg-[#0b0f19] p-6 lg:p-8">
      <div className="flex w-full justify-between items-center lg:justify-end gap-3 border-b border-[#1f2a37]/50 pb-4 mb-4">
        <h1 className="text-xl font-bold text-white tracking-wide lg:hidden">
          {UI_STRINGS.PLINKO}
        </h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-[#111928] border border-[#1f2a37] px-4 py-2 rounded-xl shadow-lg">
            <span className="text-xs font-semibold text-gray-400 uppercase">
              {UI_STRINGS.BALANCE}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981]" />
              <span className="font-extrabold text-sm text-[#f9fafb]">
                {formatCredits(balance)}
              </span>
            </div>
          </div>
          <Link
            href="/history"
            className="flex items-center gap-2 bg-[#111928] hover:bg-[#1f2a37] border border-[#1f2a37] hover:border-[#374151] px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
          >
            <History className="h-4 w-4 text-[#10b981]" />
            <span>Bet History</span>
          </Link>
        </div>
      </div>

      <div className="relative flex flex-1 w-full max-w-[650px] flex-col items-center justify-center p-4">
        <div className="relative w-full flex-1 flex items-center justify-center min-h-[300px]">
          <PlinkoCanvas />
          <div className="absolute pointer-events-none select-none text-center">
            <span className="block text-[44px] font-black tracking-widest text-slate-800/15 uppercase">
              {UI_STRINGS.PLINKO}
            </span>
            <span className="block text-xs font-bold tracking-wider text-slate-700/25 uppercase">
              {risk} risk / {rows} rows
            </span>
          </div>
        </div>
      </div>

      <div className="w-full max-w-[650px] border-t border-[#1f2a37]/50 pt-4 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {UI_STRINGS.HISTORY}
        </span>
        <div className="flex gap-1.5 overflow-hidden">
          {recentMultipliers.length === 0 ? (
            <span className="text-gray-500 text-xs font-medium italic">
              {UI_STRINGS.NO_RECENT_BETS}
            </span>
          ) : (
            recentMultipliers.map((mult, idx) => (
              <span
                key={`history-${idx}`}
                className={`border px-2 py-0.5 rounded text-xs font-bold transition-all duration-300 animate-fadeIn ${getHistoryChipStyle(
                  parseFloat(mult)
                )}`}
              >
                {mult}x
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
