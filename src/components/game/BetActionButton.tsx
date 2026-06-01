"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { UI_STRINGS } from "@/lib/constants";
import { ACTION_BUTTON_STYLES } from "@/lib/constants/bet-panel";
import type { GameMode } from "@/types/game";

const MemoizedLoader2 = React.memo(Loader2);

interface BetActionButtonProps {
  mode: GameMode;
  isPlaying: boolean;
  isAnimating: boolean;
  isManualDisabled: boolean;
  autoBetsCount: number;
  localAutoCount: number;
  onAction: () => void;
  className?: string;
}

const getActionButtonText = ({
  mode,
  isPlaying,
  isAnimating,
  autoBetsCount,
  localAutoCount,
}: Pick<
  BetActionButtonProps,
  "mode" | "isPlaying" | "isAnimating" | "autoBetsCount" | "localAutoCount"
>): string => {
  if (isPlaying && mode === "auto") {
    return autoBetsCount > 0 ? `Stop (${localAutoCount}/${autoBetsCount})` : UI_STRINGS.STOP_AUTO;
  }
  if (mode === "auto") return UI_STRINGS.START_AUTO;
  if (mode === "manual" && (isPlaying || isAnimating)) return UI_STRINGS.PLAYING;
  return UI_STRINGS.BET;
};

export const BetActionButton: React.FC<BetActionButtonProps> = ({
  mode,
  isPlaying,
  isAnimating,
  isManualDisabled,
  autoBetsCount,
  localAutoCount,
  onAction,
  className,
}) => {
  const showSpinner = mode === "manual" && (isPlaying || isAnimating);

  return (
    <button
      onClick={onAction}
      disabled={mode === "manual" && isManualDisabled}
      className={cn(
        "w-full rounded-[8px] py-3 text-center text-[18px] leading-[28px] font-bold text-white transition-all duration-200 cursor-pointer shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)] disabled:opacity-50 disabled:cursor-not-allowed tracking-[-0.439453px] flex items-center justify-center gap-2",
        isPlaying && mode === "auto" ? ACTION_BUTTON_STYLES.STOP : ACTION_BUTTON_STYLES.BET,
        className
      )}
    >
      {showSpinner && <MemoizedLoader2 className="h-5 w-5 animate-spin text-white" />}
      <span>
        {getActionButtonText({ mode, isPlaying, isAnimating, autoBetsCount, localAutoCount })}
      </span>
    </button>
  );
};
