"use client";

import React from "react";
import Link from "next/link";
import { History, LogOut, Menu, CirclePlus } from "lucide-react";
import { formatCredits } from "@/lib/utils";
import { PlinkoCanvas } from "./PlinkoCanvas";
import { useGameBoard } from "@/hooks/game/useGameBoard";
import { useBalanceQuery } from "@/hooks/game/useBalanceQuery";
import { UI_STRINGS, HISTORY_PATH } from "@/lib/constants";
import { useBetPanelModal } from "@/hooks/game/useBetPanelModal";
import { logout } from "@/lib/api";

// Memoize lucide icons to avoid re-creation/re-rendering on parent render
const MemoizedHistory = React.memo(History);
const MemoizedLogOut = React.memo(LogOut);
const MemoizedMenu = React.memo(Menu);
const MemoizedCirclePlus = React.memo(CirclePlus);

// Standalone component reading balance from TanStack Query to isolate its updates
const HeaderBalance: React.FC = () => {
  const { balance } = useBalanceQuery();

  return (
    <div className="flex items-center gap-2 bg-game-surface border border-game-border px-4 py-2 rounded-xl shadow-lg min-w-[150px] justify-between h-[38px]">
      <span className="text-xs font-semibold text-gray-400 uppercase">
        {UI_STRINGS.BALANCE}
      </span>
      <div className="flex items-center gap-1.5 min-w-[70px] justify-end">
        <span className="w-2.5 h-2.5 rounded-full bg-primary shadow-[0_0_8px_var(--color-primary)] flex-shrink-0" />
        <span className="font-extrabold text-sm text-foreground">
          {formatCredits(balance)}
        </span>
      </div>
    </div>
  );
};

// Compact balance pill for the mobile header (isolated so balance updates don't re-render the bar)
const MobileBalancePill: React.FC = () => {
  const { balance } = useBalanceQuery();

  return (
    <div className="flex items-center gap-1.5 rounded-full bg-game-bg border border-game-border px-3 py-1.5">
      <MemoizedCirclePlus className="h-4 w-4 text-primary flex-shrink-0" />
      <span className="font-bold text-sm text-primary">{formatCredits(balance)}</span>
    </div>
  );
};

// Compact single-row header shown only on mobile: menu (settings) · logo · balance · logout icon
const MobileHeader: React.FC = () => {
  const { open: openBetPanel } = useBetPanelModal();

  return (
    <div className="flex w-full items-center justify-between gap-3 border-b border-game-border/50 pb-4 lg:hidden">
      <div className="flex items-center gap-3">
        <button
          onClick={openBetPanel}
          aria-label="Menu"
          className="text-gray-300 hover:text-white transition-colors active:scale-95"
        >
          <MemoizedMenu className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-white tracking-wide">{UI_STRINGS.PLINKO}</h1>
        <MobileBalancePill />
      </div>
      <button
        onClick={logout}
        aria-label={UI_STRINGS.LOGOUT}
        className="rounded-lg bg-game-bg border border-game-border hover:border-game-border-hover p-2 text-gray-300 hover:text-white transition-all active:scale-95"
      >
        <MemoizedLogOut className="h-4 w-4" />
      </button>
    </div>
  );
};

// Standalone memoized header actions component to completely prevent button re-rendering
const HeaderActions = React.memo(() => {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      <Link
        href={HISTORY_PATH}
        className="flex items-center gap-2 bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
      >
        <MemoizedHistory className="h-4 w-4 text-primary" />
        <span>{UI_STRINGS.BET_HISTORY}</span>
      </Link>
      <button
        onClick={logout}
        className="flex items-center gap-2 bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover px-4 py-2 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
      >
        <MemoizedLogOut className="h-4 w-4 text-primary" />
        <span>{UI_STRINGS.LOGOUT}</span>
      </button>
    </div>
  );
});
HeaderActions.displayName = "HeaderActions";

export const GameBoard: React.FC = () => {
  // Triggers initial profile/config loading without subscribing to rapidly changing states
  useGameBoard();

  return (
    <div className="flex h-full w-full flex-col items-center justify-between bg-game-bg p-6 lg:p-8">
      {/* Top Header */}
      <div className="w-full mb-4">
        {/* Mobile: compact single-row card */}
        <MobileHeader />

        {/* Desktop: balance plate + History/Logout text buttons */}
        <div className="hidden w-full flex-wrap justify-between items-center gap-3 border-b border-game-border/50 pb-4 lg:flex">
          <HeaderBalance />
          <HeaderActions />
        </div>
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
