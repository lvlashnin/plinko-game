"use client";

import React from "react";
import Link from "next/link";
import { History, LogOut, Loader2 } from "lucide-react";
import { formatCredits } from "@/lib/utils";
import { PlinkoCanvas } from "./PlinkoCanvas";
import { useGameBoard } from "@/hooks/useGameBoard";
import { UI_STRINGS } from "@/lib/constants";
import { useGameStore } from "@/lib/store/useGameStore";
import { logout } from "@/lib/api";

// Memoize lucide icons to avoid re-creation/re-rendering on parent render
const MemoizedHistory = React.memo(History);
const MemoizedLogOut = React.memo(LogOut);
const MemoizedLoader2 = React.memo(Loader2);

// Standalone component subscribing to balance to isolate its high-frequency updates
const HeaderBalance: React.FC = () => {
  const balance = useGameStore((state) => state.balance);
  const isBalanceLoaded = useGameStore((state) => state.isBalanceLoaded);

  return (
    <div className="flex items-center gap-2 bg-[#111928] border border-[#1f2a37] px-4 py-2 rounded-xl shadow-lg min-w-[150px] justify-between h-[38px]">
      <span className="text-xs font-semibold text-gray-400 uppercase">
        {UI_STRINGS.BALANCE}
      </span>
      <div className="flex items-center gap-1.5 min-w-[70px] justify-end">
        {isBalanceLoaded ? (
          <>
            <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981] flex-shrink-0" />
            <span className="font-extrabold text-sm text-[#f9fafb]">
              {formatCredits(balance)}
            </span>
          </>
        ) : (
          <MemoizedLoader2 className="h-4 w-4 animate-spin text-[#10b981]" />
        )}
      </div>
    </div>
  );
};

// Standalone memoized header actions component to completely prevent button re-rendering
const HeaderActions = React.memo(() => {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link
        href="/history"
        className="flex items-center gap-2 bg-[#111928] hover:bg-[#1f2a37] border border-[#1f2a37] hover:border-[#374151] px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
      >
        <MemoizedHistory className="h-4 w-4 text-[#10b981]" />
        <span>Bet History</span>
      </Link>
      <button
        onClick={logout}
        className="flex items-center gap-2 bg-[#111928] hover:bg-[#1f2a37] border border-[#1f2a37] hover:border-[#374151] px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
      >
        <MemoizedLogOut className="h-4 w-4 text-[#10b981]" />
        <span>Logout</span>
      </button>
    </div>
  );
});
HeaderActions.displayName = "HeaderActions";

export const GameBoard: React.FC = () => {
  // Triggers initial profile/config loading without subscribing to rapidly changing states
  useGameBoard();

  return (
    <div className="flex h-full w-full flex-col items-center justify-between bg-[#0b0f19] p-6 lg:p-8">
      {/* Top Header */}
      <div className="flex w-full flex-wrap justify-between items-center gap-3 border-b border-[#1f2a37]/50 pb-4 mb-4">
        {/* Left Side: Logo and Balance plate */}
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold text-white tracking-wide lg:hidden">
            {UI_STRINGS.PLINKO}
          </h1>
          <HeaderBalance />
        </div>

        {/* Right Side: History and Logout buttons */}
        <HeaderActions />
      </div>

      {/* Game Canvas Container */}
      <div className="relative flex flex-1 w-full max-w-[650px] flex-col items-center justify-center p-4">
        <div className="relative w-full flex-1 flex items-center justify-center min-h-[300px]">
          <PlinkoCanvas />
        </div>
      </div>
    </div>
  );
};
